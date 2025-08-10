import json
import os
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import Column, String, DateTime, Float, Integer, Text
from sqlalchemy.sql import func
from app.core.database import Base
from app.core.config import settings

class APIUsage(Base):
    __tablename__ = "api_usage"
    
    id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    project_id = Column(String, nullable=True)
    model = Column(String, nullable=False)
    prompt_tokens = Column(Integer, nullable=False)
    completion_tokens = Column(Integer, nullable=False)
    total_tokens = Column(Integer, nullable=False)
    cost_krw = Column(Float, nullable=False)  # 한국 원화 기준
    request_type = Column(String, nullable=False)  # 'collaboration', 'artifact_generation'
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class CostManager:
    def __init__(self):
        # OpenAI API 가격 (2024년 기준, KRW)
        self.pricing = {
            "gpt-4": {
                "input": 0.04,   # 1K tokens당 원화
                "output": 0.12   # 1K tokens당 원화
            },
            "gpt-3.5-turbo": {
                "input": 0.002,  # 1K tokens당 원화
                "output": 0.002  # 1K tokens당 원화
            }
        }
        
        # 월간 사용 한도 (원화)
        self.monthly_limit = 5000  # 5,000원
        self.daily_limit = 500     # 500원 (일일 한도)
        self.per_session_limit = 100  # 100원 (세션당 한도)
        
        # 경고 임계값
        self.warning_threshold = 0.8  # 80% 사용 시 경고
        self.critical_threshold = 0.95  # 95% 사용 시 중요 경고
    
    def calculate_cost(self, model: str, prompt_tokens: int, completion_tokens: int) -> float:
        """토큰 사용량을 기반으로 비용 계산 (KRW)"""
        if model not in self.pricing:
            model = "gpt-4"  # 기본값
        
        pricing = self.pricing[model]
        
        input_cost = (prompt_tokens / 1000) * pricing["input"]
        output_cost = (completion_tokens / 1000) * pricing["output"]
        
        return round(input_cost + output_cost, 2)
    
    def record_usage(
        self, 
        db: Session,
        user_id: str,
        project_id: Optional[str],
        model: str,
        prompt_tokens: int,
        completion_tokens: int,
        request_type: str
    ) -> Dict[str, Any]:
        """API 사용량 기록"""
        import uuid
        
        total_tokens = prompt_tokens + completion_tokens
        cost = self.calculate_cost(model, prompt_tokens, completion_tokens)
        
        usage_record = APIUsage(
            id=str(uuid.uuid4()),
            user_id=user_id,
            project_id=project_id,
            model=model,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            cost_krw=cost,
            request_type=request_type
        )
        
        db.add(usage_record)
        db.commit()
        
        return {
            "cost": cost,
            "tokens": total_tokens,
            "record_id": usage_record.id
        }
    
    def get_usage_stats(self, db: Session, user_id: str) -> Dict[str, Any]:
        """사용자의 사용량 통계 조회"""
        now = datetime.utcnow()
        
        # 이번 달 사용량
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        monthly_usage = db.query(func.sum(APIUsage.cost_krw)).filter(
            APIUsage.user_id == user_id,
            APIUsage.created_at >= month_start
        ).scalar() or 0.0
        
        # 오늘 사용량
        day_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        daily_usage = db.query(func.sum(APIUsage.cost_krw)).filter(
            APIUsage.user_id == user_id,
            APIUsage.created_at >= day_start
        ).scalar() or 0.0
        
        # 최근 7일 사용량 (차트용)
        weekly_stats = []
        for i in range(7):
            date = now - timedelta(days=i)
            date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
            date_end = date_start + timedelta(days=1)
            
            day_cost = db.query(func.sum(APIUsage.cost_krw)).filter(
                APIUsage.user_id == user_id,
                APIUsage.created_at >= date_start,
                APIUsage.created_at < date_end
            ).scalar() or 0.0
            
            weekly_stats.append({
                "date": date.strftime("%Y-%m-%d"),
                "cost": round(day_cost, 2)
            })
        
        weekly_stats.reverse()
        
        # 사용량 레벨 계산
        monthly_percentage = (monthly_usage / self.monthly_limit) * 100
        daily_percentage = (daily_usage / self.daily_limit) * 100
        
        # 상태 결정
        if monthly_percentage >= self.critical_threshold * 100:
            status = "critical"
            message = "월간 사용 한도에 거의 도달했습니다!"
        elif monthly_percentage >= self.warning_threshold * 100:
            status = "warning"
            message = "월간 사용량이 80%를 초과했습니다."
        elif daily_percentage >= self.warning_threshold * 100:
            status = "warning"
            message = "일일 사용량이 80%를 초과했습니다."
        else:
            status = "normal"
            message = "정상 사용 중입니다."
        
        return {
            "monthly_usage": round(monthly_usage, 2),
            "monthly_limit": self.monthly_limit,
            "monthly_percentage": round(monthly_percentage, 1),
            "daily_usage": round(daily_usage, 2),
            "daily_limit": self.daily_limit,
            "daily_percentage": round(daily_percentage, 1),
            "remaining_monthly": round(self.monthly_limit - monthly_usage, 2),
            "remaining_daily": round(self.daily_limit - daily_usage, 2),
            "weekly_stats": weekly_stats,
            "status": status,
            "message": message
        }
    
    def check_usage_limit(self, db: Session, user_id: str, estimated_cost: float = 0) -> Dict[str, Any]:
        """사용량 한도 확인"""
        stats = self.get_usage_stats(db, user_id)
        
        # 월간 한도 확인
        if stats["monthly_usage"] + estimated_cost > self.monthly_limit:
            return {
                "allowed": False,
                "reason": "monthly_limit_exceeded",
                "message": f"월간 사용 한도({self.monthly_limit}원)를 초과합니다.",
                "current_usage": stats["monthly_usage"],
                "limit": self.monthly_limit
            }
        
        # 일일 한도 확인
        if stats["daily_usage"] + estimated_cost > self.daily_limit:
            return {
                "allowed": False,
                "reason": "daily_limit_exceeded", 
                "message": f"일일 사용 한도({self.daily_limit}원)를 초과합니다.",
                "current_usage": stats["daily_usage"],
                "limit": self.daily_limit
            }
        
        return {
            "allowed": True,
            "message": "사용 가능합니다.",
            "estimated_cost": estimated_cost
        }
    
    def estimate_collaboration_cost(self, idea_length: int) -> float:
        """협업 세션 예상 비용 계산"""
        # 아이디어 길이를 기반으로 예상 토큰 수 계산
        estimated_input_tokens = len(idea_length.split()) * 1.3  # 단어당 약 1.3 토큰
        estimated_output_tokens = 8000  # 10개 역할 * 평균 800 토큰
        
        return self.calculate_cost("gpt-4", int(estimated_input_tokens), int(estimated_output_tokens))
    
    def get_admin_usage_stats(self, db: Session) -> Dict[str, Any]:
        """관리자용 전체 사용량 통계"""
        now = datetime.utcnow()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        # 이번 달 전체 사용량
        total_monthly_cost = db.query(func.sum(APIUsage.cost_krw)).filter(
            APIUsage.created_at >= month_start
        ).scalar() or 0.0
        
        # 이번 달 전체 토큰 사용량
        total_monthly_tokens = db.query(func.sum(APIUsage.total_tokens)).filter(
            APIUsage.created_at >= month_start
        ).scalar() or 0
        
        # 사용자별 사용량 (상위 10명)
        top_users = db.query(
            APIUsage.user_id,
            func.sum(APIUsage.cost_krw).label('total_cost'),
            func.sum(APIUsage.total_tokens).label('total_tokens')
        ).filter(
            APIUsage.created_at >= month_start
        ).group_by(APIUsage.user_id).order_by(
            func.sum(APIUsage.cost_krw).desc()
        ).limit(10).all()
        
        # 일별 사용량 (최근 30일)
        daily_stats = []
        for i in range(30):
            date = now - timedelta(days=i)
            date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
            date_end = date_start + timedelta(days=1)
            
            day_cost = db.query(func.sum(APIUsage.cost_krw)).filter(
                APIUsage.created_at >= date_start,
                APIUsage.created_at < date_end
            ).scalar() or 0.0
            
            daily_stats.append({
                "date": date.strftime("%Y-%m-%d"),
                "cost": round(day_cost, 2)
            })
        
        daily_stats.reverse()
        
        return {
            "total_monthly_cost": round(total_monthly_cost, 2),
            "total_monthly_tokens": total_monthly_tokens,
            "top_users": [
                {
                    "user_id": user.user_id,
                    "cost": round(user.total_cost, 2),
                    "tokens": user.total_tokens
                }
                for user in top_users
            ],
            "daily_stats": daily_stats,
            "average_daily_cost": round(total_monthly_cost / now.day, 2)
        }

# 전역 인스턴스
cost_manager = CostManager()