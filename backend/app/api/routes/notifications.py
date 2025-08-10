from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.notification import Notification, NotificationType
from app.api.deps import get_current_user
from app.schemas.notification import NotificationResponse, NotificationCreate

router = APIRouter()

@router.get("/", response_model=dict)
async def get_notifications(
    limit: int = 20,
    offset: int = 0,
    unread_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용자 알림 목록 조회"""
    
    query = db.query(Notification).filter(Notification.user_id == current_user.id)
    
    if unread_only:
        query = query.filter(Notification.read == False)
    
    notifications = query.order_by(desc(Notification.created_at)).offset(offset).limit(limit).all()
    
    # 읽지 않은 알림 수
    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.read == False
    ).count()
    
    return {
        "notifications": [
            {
                "id": n.id,
                "type": n.type.value if n.type else "info",
                "title": n.title,
                "message": n.message,
                "read": n.read,
                "created_at": n.created_at.isoformat() if n.created_at else None,
                "metadata": n.metadata
            }
            for n in notifications
        ],
        "unread_count": unread_count,
        "total": len(notifications)
    }

@router.post("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """알림을 읽음으로 표시"""
    
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="알림을 찾을 수 없습니다"
        )
    
    notification.read = True
    notification.updated_at = datetime.utcnow()
    db.commit()
    
    return {"message": "알림이 읽음으로 표시되었습니다"}

@router.post("/mark-all-read")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """모든 알림을 읽음으로 표시"""
    
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.read == False
    ).update({
        "read": True,
        "updated_at": datetime.utcnow()
    })
    
    db.commit()
    
    return {"message": "모든 알림이 읽음으로 표시되었습니다"}

@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """알림 삭제"""
    
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="알림을 찾을 수 없습니다"
        )
    
    db.delete(notification)
    db.commit()
    
    return {"message": "알림이 삭제되었습니다"}

@router.post("/")
async def create_notification(
    notification_data: NotificationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """새 알림 생성 (시스템 내부용)"""
    
    notification = Notification(
        user_id=current_user.id,
        type=NotificationType(notification_data.type),
        title=notification_data.title,
        message=notification_data.message,
        metadata=notification_data.metadata,
        read=False
    )
    
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    return {
        "id": notification.id,
        "message": "알림이 생성되었습니다"
    }

# 시스템 알림 생성 유틸리티 함수들
async def create_system_notification(
    db: Session,
    user_id: str,
    notification_type: NotificationType,
    title: str,
    message: str,
    metadata: dict = None
):
    """시스템 알림 생성"""
    
    notification = Notification(
        user_id=user_id,
        type=notification_type,
        title=title,
        message=message,
        metadata=metadata or {},
        read=False
    )
    
    db.add(notification)
    db.commit()
    
    return notification

# 미리 정의된 알림 생성 함수들
async def notify_project_created(db: Session, user_id: str, project_name: str, project_id: str):
    """프로젝트 생성 알림"""
    return await create_system_notification(
        db=db,
        user_id=user_id,
        notification_type=NotificationType.SUCCESS,
        title="프로젝트 생성 완료",
        message=f"새 프로젝트 '{project_name}'가 성공적으로 생성되었습니다.",
        metadata={"project_id": project_id}
    )

async def notify_artifact_generated(db: Session, user_id: str, artifact_type: str, project_name: str, artifact_id: str):
    """산출물 생성 알림"""
    return await create_system_notification(
        db=db,
        user_id=user_id,
        notification_type=NotificationType.SUCCESS,
        title="산출물 생성 완료",
        message=f"{artifact_type} 문서가 '{project_name}' 프로젝트에 생성되었습니다.",
        metadata={"artifact_id": artifact_id}
    )

async def notify_collaboration_started(db: Session, user_id: str, project_name: str, session_id: str):
    """AI 협업 시작 알림"""
    return await create_system_notification(
        db=db,
        user_id=user_id,
        notification_type=NotificationType.INFO,
        title="AI 협업 시작",
        message=f"'{project_name}' 프로젝트에서 AI 팀 협업이 시작되었습니다.",
        metadata={"session_id": session_id}
    )

async def notify_usage_warning(db: Session, user_id: str, percentage: int):
    """사용량 경고 알림"""
    return await create_system_notification(
        db=db,
        user_id=user_id,
        notification_type=NotificationType.WARNING,
        title="사용량 한도 경고",
        message=f"월간 API 사용량이 {percentage}%에 도달했습니다. 사용량을 확인해주세요.",
        metadata={"usage_percentage": percentage}
    )

async def notify_usage_limit_exceeded(db: Session, user_id: str):
    """사용량 한도 초과 알림"""
    return await create_system_notification(
        db=db,
        user_id=user_id,
        notification_type=NotificationType.ERROR,
        title="사용량 한도 초과",
        message="API 사용량 한도를 초과했습니다. AI 기능이 일시적으로 제한됩니다.",
        metadata={"action_required": True}
    )