from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from app.core.database import get_db
from app.models.user import User
from app.models.project import Project, ProjectStatus
from app.models.artifact import Artifact
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectListResponse
from app.api.deps import get_current_user, get_project_with_permission

router = APIRouter()

@router.get("", response_model=ProjectListResponse)
async def get_projects(
    status: Optional[str] = Query(None, description="프로젝트 상태 필터"),
    search: Optional[str] = Query(None, description="검색어"),
    limit: int = Query(20, ge=1, le=100, description="결과 개수 제한"),
    offset: int = Query(0, ge=0, description="결과 시작 위치"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자의 프로젝트 목록 조회"""
    query = db.query(Project).filter(Project.owner_id == current_user.id)
    
    # Apply status filter
    if status and status != "all":
        try:
            status_enum = ProjectStatus(status)
            query = query.filter(Project.status == status_enum)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="올바르지 않은 상태값입니다"
            )
    
    # Apply search filter
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Project.name.ilike(search_term)) |
            (Project.description.ilike(search_term))
        )
    
    # Get total count
    total = query.count()
    
    # Apply pagination and get results
    projects = query.order_by(Project.updated_at.desc()).offset(offset).limit(limit).all()
    
    # Add artifacts count for each project
    project_responses = []
    for project in projects:
        artifacts_count = db.query(func.count(Artifact.id)).filter(
            Artifact.project_id == project.id
        ).scalar()
        
        project_dict = project.to_dict()
        project_dict["artifacts_count"] = artifacts_count
        project_responses.append(ProjectResponse(**project_dict))
    
    return ProjectListResponse(
        projects=project_responses,
        total=total,
        limit=limit,
        offset=offset
    )

@router.post("", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """새 프로젝트 생성"""
    new_project = Project(
        name=project_data.name,
        description=project_data.description,
        founder_input=project_data.founder_input,
        owner_id=current_user.id
    )
    
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    
    return ProjectResponse(**new_project.to_dict())

@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """프로젝트 상세 조회"""
    # Add artifacts count
    artifacts_count = db.query(func.count(Artifact.id)).filter(
        Artifact.project_id == project.id
    ).scalar()
    
    project_dict = project.to_dict()
    project_dict["artifacts_count"] = artifacts_count
    
    return ProjectResponse(**project_dict)

@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_data: ProjectUpdate,
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """프로젝트 정보 수정"""
    update_data = project_data.dict(exclude_unset=True)
    
    # Validate status if provided
    if "status" in update_data:
        try:
            status_enum = ProjectStatus(update_data["status"])
            project.status = status_enum
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="올바르지 않은 상태값입니다"
            )
        del update_data["status"]
    
    # Update other fields
    for field, value in update_data.items():
        setattr(project, field, value)
    
    db.commit()
    db.refresh(project)
    
    return ProjectResponse(**project.to_dict())

@router.delete("/{project_id}")
async def delete_project(
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """프로젝트 삭제"""
    db.delete(project)
    db.commit()
    
    return {"message": "프로젝트가 삭제되었습니다"}

@router.get("/{project_id}/json")
async def get_project_json(
    project: Project = Depends(get_project_with_permission)
):
    """프로젝트 JSON 데이터 조회"""
    if not project.project_json:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="프로젝트 JSON 데이터가 없습니다"
        )
    
    return project.project_json