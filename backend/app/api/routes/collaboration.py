from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.project import Project, ProjectStatus
from app.models.message import Message, AIRole
from app.api.deps import get_current_user, get_project_with_permission
from app.services.ai_service import AICollaborationService
from app.services.websocket_service import websocket_service
from app.services.artifact_generator import ArtifactGeneratorService

router = APIRouter()

class CollaborationStart(BaseModel):
    idea: str

class CollaborationMessage(BaseModel):
    content: str
    role: Optional[str] = None

class CollaborationResponse(BaseModel):
    id: str
    status: str
    messages: List[Dict[str, Any]]
    progress: int
    current_step: Optional[str] = None

# Initialize services
ai_service = AICollaborationService()
artifact_service = ArtifactGeneratorService()

@router.post("/{project_id}/collaboration/start")
async def start_collaboration(
    project_id: str,
    collaboration_data: CollaborationStart,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """AI 협업 세션 시작"""
    # Update project status to ACTIVE
    project.status = ProjectStatus.ACTIVE
    project.founder_input = collaboration_data.idea
    db.commit()
    
    # Generate session ID
    session_id = str(uuid.uuid4())
    
    # Start collaboration in background
    background_tasks.add_task(
        run_collaboration,
        project_id,
        collaboration_data.idea,
        session_id,
        current_user.id,
        db
    )
    
    return {
        "session_id": session_id,
        "status": "STARTED",
        "message": "AI 협업이 시작되었습니다"
    }

@router.get("/{project_id}/collaboration")
async def get_collaboration_status(
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """협업 상태 및 메시지 조회"""
    # Get messages for this project
    messages = db.query(Message).filter(
        Message.project_id == project.id
    ).order_by(Message.created_at.asc()).all()
    
    # Convert messages to dict
    message_list = [msg.to_dict() for msg in messages]
    
    # Determine status and progress
    if not messages:
        status = "PENDING"
        progress = 0
        current_step = None
    elif len(messages) < 10:  # 10 roles
        status = "ACTIVE"
        progress = int((len(messages) / 10) * 100)
        current_step = "collaboration"
    else:
        status = "COMPLETED"
        progress = 100
        current_step = "completed"
    
    return CollaborationResponse(
        id=project.id,
        status=status,
        messages=message_list,
        progress=progress,
        current_step=current_step
    )

@router.post("/{project_id}/collaboration/message")
async def send_collaboration_message(
    project_id: str,
    message_data: CollaborationMessage,
    current_user: User = Depends(get_current_user),
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """협업 메시지 전송 (사용자 질문/피드백)"""
    # Save user message
    user_message = Message(
        project_id=project_id,
        role=AIRole.PM,  # User messages go through PM
        content=f"[사용자 질문] {message_data.content}",
        session_id=f"user_{current_user.id}"
    )
    
    db.add(user_message)
    db.commit()
    
    # Broadcast to WebSocket
    await websocket_service.broadcast_to_project(project_id, 'collaboration_message', {
        'id': user_message.id,
        'role': 'USER',
        'content': message_data.content,
        'timestamp': user_message.created_at.isoformat(),
        'user_id': current_user.id
    })
    
    return {"message": "메시지가 전송되었습니다", "id": user_message.id}

@router.get("/{project_id}/collaboration/history")
async def get_collaboration_history(
    project: Project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """협업 히스토리 조회"""
    messages = db.query(Message).filter(
        Message.project_id == project.id
    ).order_by(Message.created_at.asc()).all()
    
    return {
        "messages": [msg.to_dict() for msg in messages],
        "total": len(messages)
    }

async def run_collaboration(
    project_id: str,
    idea: str,
    session_id: str,
    user_id: str,
    db: Session
):
    """백그라운드에서 AI 협업 실행"""
    try:
        # Callback function for real-time updates
        async def collaboration_callback(message_data: Dict[str, Any], progress: int):
            # Save message to database
            message = Message(
                project_id=project_id,
                role=AIRole(message_data["role"]),
                content=message_data["content"],
                decisions=message_data.get("decisions"),
                session_id=session_id
            )
            
            db.add(message)
            db.commit()
            db.refresh(message)
            
            # Broadcast to WebSocket
            await websocket_service.broadcast_to_project(project_id, 'collaboration_message', {
                **message.to_dict(),
                'progress': progress
            })
            
            # Update progress
            await websocket_service.broadcast_to_project(project_id, 'collaboration_progress', {
                'project_id': project_id,
                'progress': progress,
                'current_step': 'collaboration',
                'timestamp': datetime.utcnow().isoformat()
            })
        
        # Run AI collaboration
        result = await ai_service.orchestrate_collaboration(
            idea,
            session_id,
            user_id,
            project_id,
            db,
            callback=collaboration_callback
        )
        
        # Update project status
        project = db.query(Project).filter(Project.id == project_id).first()
        if project:
            project.status = ProjectStatus.COMPLETED
            project.progress = 100
            db.commit()
        
        # Generate artifacts after collaboration is complete
        await artifact_service.generate_all_artifacts(project_id, result, db)
        
        # Notify completion
        await websocket_service.broadcast_to_project(project_id, 'collaboration_completed', {
            'project_id': project_id,
            'session_id': session_id,
            'status': 'COMPLETED',
            'message': 'AI 협업이 완료되었습니다. 산출물을 확인해보세요!',
            'timestamp': datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        print(f"Error in collaboration: {str(e)}")
        
        # Notify error
        await websocket_service.broadcast_to_project(project_id, 'collaboration_error', {
            'project_id': project_id,
            'error': str(e),
            'message': '협업 중 오류가 발생했습니다. 다시 시도해주세요.',
            'timestamp': datetime.utcnow().isoformat()
        })
        
        # Update project status to draft
        project = db.query(Project).filter(Project.id == project_id).first()
        if project:
            project.status = ProjectStatus.DRAFT
            db.commit()