from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from typing import Dict, Any, List

from app.core.database import get_db
from app.models.user import User, UserRole
from app.models.project import Project, ProjectStatus
from app.models.artifact import Artifact
from app.models.message import Message
from app.api.deps import get_admin_user

router = APIRouter()

@router.get("/stats")
async def get_admin_stats(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """관리자 대시보드 통계 조회"""
    
    # Basic counts
    total_users = db.query(func.count(User.id)).scalar()
    total_projects = db.query(func.count(Project.id)).scalar()
    total_artifacts = db.query(func.count(Artifact.id)).scalar()
    total_collaborations = db.query(func.count(Message.session_id.distinct())).scalar()
    
    # Active users (logged in within last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    active_users = db.query(func.count(User.id)).filter(
        User.updated_at >= thirty_days_ago
    ).scalar()
    
    # Active projects
    active_projects = db.query(func.count(Project.id)).filter(
        Project.status == ProjectStatus.ACTIVE
    ).scalar()
    
    # Completed projects
    completed_projects = db.query(func.count(Project.id)).filter(
        Project.status == ProjectStatus.COMPLETED
    ).scalar()
    
    # New projects this month
    first_day_of_month = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    new_projects_this_month = db.query(func.count(Project.id)).filter(
        Project.created_at >= first_day_of_month
    ).scalar()
    
    # System health (mock data - in real implementation, check actual services)
    system_health = {
        "api_status": "healthy",
        "database_status": "healthy", 
        "ai_service_status": "healthy",
        "last_check": datetime.utcnow().isoformat()
    }
    
    # Recent activity
    recent_activity = []
    
    # Recent user registrations
    recent_users = db.query(User).order_by(desc(User.created_at)).limit(5).all()
    for user in recent_users:
        recent_activity.append({
            "id": f"user_{user.id}",
            "type": "user_registered",
            "user_email": user.email,
            "description": f"{user.name}님이 회원가입했습니다",
            "created_at": user.created_at.isoformat() if user.created_at else None
        })
    
    # Recent project creations
    recent_projects = db.query(Project).order_by(desc(Project.created_at)).limit(5).all()
    for project in recent_projects:
        owner = db.query(User).filter(User.id == project.owner_id).first()
        recent_activity.append({
            "id": f"project_{project.id}",
            "type": "project_created",
            "user_email": owner.email if owner else "Unknown",
            "description": f"새 프로젝트 '{project.name}'가 생성되었습니다",
            "created_at": project.created_at.isoformat() if project.created_at else None
        })
    
    # Sort recent activity by date
    recent_activity.sort(key=lambda x: x["created_at"] or "", reverse=True)
    recent_activity = recent_activity[:10]
    
    # Usage stats for the last 7 days
    usage_stats = []
    for i in range(7):
        date = datetime.utcnow() - timedelta(days=i)
        date_str = date.strftime("%Y-%m-%d")
        
        # Count users, projects, and collaborations for this date
        day_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        
        users_count = db.query(func.count(User.id)).filter(
            User.created_at >= day_start,
            User.created_at < day_end
        ).scalar()
        
        projects_count = db.query(func.count(Project.id)).filter(
            Project.created_at >= day_start,
            Project.created_at < day_end
        ).scalar()
        
        collaborations_count = db.query(func.count(Message.session_id.distinct())).filter(
            Message.created_at >= day_start,
            Message.created_at < day_end
        ).scalar()
        
        usage_stats.append({
            "date": date_str,
            "users": users_count,
            "projects": projects_count,
            "collaborations": collaborations_count
        })
    
    usage_stats.reverse()  # Show oldest to newest
    
    return {
        "total_users": total_users,
        "active_users": active_users,
        "total_projects": total_projects,
        "active_projects": active_projects,
        "completed_projects": completed_projects,
        "new_projects_this_month": new_projects_this_month,
        "total_artifacts": total_artifacts,
        "total_collaborations": total_collaborations,
        "system_health": system_health,
        "recent_activity": recent_activity,
        "usage_stats": usage_stats
    }

@router.get("/users")
async def get_admin_users(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """사용자 관리 정보 조회"""
    
    # Recent users
    recent_users = db.query(User).order_by(desc(User.created_at)).limit(20).all()
    
    # User role distribution
    role_distribution = {}
    for role in UserRole:
        count = db.query(func.count(User.id)).filter(User.role == role).scalar()
        role_distribution[role.value] = count
    
    return {
        "recent_users": [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role.value if user.role else "USER",
                "is_active": user.is_active,
                "created_at": user.created_at.isoformat() if user.created_at else None
            }
            for user in recent_users
        ],
        "role_distribution": role_distribution,
        "total_users": len(recent_users)
    }

@router.get("/projects")
async def get_admin_projects(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """프로젝트 관리 정보 조회"""
    
    # Project status distribution
    status_distribution = {}
    for status in ProjectStatus:
        count = db.query(func.count(Project.id)).filter(Project.status == status).scalar()
        status_distribution[status.value] = count
    
    # Recent projects
    recent_projects = db.query(Project).order_by(desc(Project.created_at)).limit(20).all()
    
    project_list = []
    for project in recent_projects:
        owner = db.query(User).filter(User.id == project.owner_id).first()
        artifacts_count = db.query(func.count(Artifact.id)).filter(
            Artifact.project_id == project.id
        ).scalar()
        
        project_list.append({
            "id": project.id,
            "name": project.name,
            "status": project.status.value if project.status else "DRAFT",
            "owner_name": owner.name if owner else "Unknown",
            "owner_email": owner.email if owner else "Unknown",
            "artifacts_count": artifacts_count,
            "progress": project.progress or 0,
            "created_at": project.created_at.isoformat() if project.created_at else None
        })
    
    return {
        "status_distribution": status_distribution,
        "recent_projects": project_list,
        "total_projects": len(project_list)
    }

@router.get("/system/health")
async def get_system_health(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """시스템 상태 확인"""
    
    health_status = {
        "api_status": "healthy",
        "database_status": "healthy",
        "ai_service_status": "healthy",
        "last_check": datetime.utcnow().isoformat()
    }
    
    try:
        # Test database connection
        db.execute("SELECT 1")
        health_status["database_status"] = "healthy"
    except Exception as e:
        health_status["database_status"] = "error"
        health_status["database_error"] = str(e)
    
    # In a real implementation, you would test:
    # - OpenAI API connectivity
    # - Redis connectivity
    # - External service dependencies
    # - Disk space, memory usage, etc.
    
    return health_status

@router.post("/users/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: str,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """사용자 활성/비활성 토글"""
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="사용자를 찾을 수 없습니다"
        )
    
    # Don't allow deactivating other admins
    if user.role == UserRole.ADMIN and user.id != admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="다른 관리자를 비활성화할 수 없습니다"
        )
    
    user.is_active = not user.is_active
    db.commit()
    
    return {
        "message": f"사용자가 {'활성화' if user.is_active else '비활성화'}되었습니다",
        "user_id": user_id,
        "is_active": user.is_active
    }

@router.post("/users/{user_id}/role")
async def change_user_role(
    user_id: str,
    role_data: dict,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """사용자 역할 변경"""
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="사용자를 찾을 수 없습니다"
        )
    
    try:
        new_role = UserRole(role_data.get("role"))
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="올바르지 않은 역할입니다"
        )
    
    # Don't allow changing own role
    if user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="자신의 역할을 변경할 수 없습니다"
        )
    
    old_role = user.role
    user.role = new_role
    db.commit()
    
    return {
        "message": f"사용자 역할이 {old_role.value}에서 {new_role.value}로 변경되었습니다",
        "user_id": user_id,
        "old_role": old_role.value,
        "new_role": new_role.value
    }

@router.delete("/projects/{project_id}")
async def admin_delete_project(
    project_id: str,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """관리자 권한으로 프로젝트 삭제"""
    
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="프로젝트를 찾을 수 없습니다"
        )
    
    project_name = project.name
    db.delete(project)
    db.commit()
    
    return {
        "message": f"프로젝트 '{project_name}'가 삭제되었습니다",
        "project_id": project_id
    }