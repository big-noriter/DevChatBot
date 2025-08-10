from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
from app.api.deps import get_current_user, get_admin_user
from app.services.cost_manager import cost_manager

router = APIRouter()

@router.get("/usage/stats")
async def get_usage_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """현재 사용자의 API 사용량 통계 조회"""
    stats = cost_manager.get_usage_stats(db, current_user.id)
    return stats

@router.get("/usage/check")
async def check_usage_limit(
    estimated_cost: float = 0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사용량 한도 확인"""
    result = cost_manager.check_usage_limit(db, current_user.id, estimated_cost)
    return result

@router.get("/usage/estimate-collaboration")
async def estimate_collaboration_cost(
    idea: str,
    current_user: User = Depends(get_current_user)
):
    """협업 세션 예상 비용 계산"""
    estimated_cost = cost_manager.estimate_collaboration_cost(idea)
    return {
        "estimated_cost": estimated_cost,
        "currency": "KRW"
    }

@router.get("/admin/usage/stats")
async def get_admin_usage_stats(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """관리자용 전체 사용량 통계"""
    stats = cost_manager.get_admin_usage_stats(db)
    return stats