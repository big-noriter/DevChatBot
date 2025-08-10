import socketio
from typing import Dict, List, Any
import json
from app.core.config import settings

# Create Socket.IO server
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=settings.ALLOWED_ORIGINS,
    logger=settings.DEBUG,
    engineio_logger=settings.DEBUG
)

class WebSocketService:
    def __init__(self):
        self.active_sessions: Dict[str, List[str]] = {}
        self.user_sessions: Dict[str, str] = {}  # user_id -> session_id mapping
    
    async def join_project_room(self, sid: str, project_id: str, user_id: str):
        """사용자를 프로젝트 룸에 참여시킴"""
        room_name = f"project_{project_id}"
        await sio.enter_room(sid, room_name)
        
        # Track active sessions
        if project_id not in self.active_sessions:
            self.active_sessions[project_id] = []
        if sid not in self.active_sessions[project_id]:
            self.active_sessions[project_id].append(sid)
        
        # Track user sessions
        self.user_sessions[user_id] = sid
        
        print(f"User {user_id} joined project {project_id} room")
    
    async def leave_project_room(self, sid: str, project_id: str, user_id: str):
        """사용자를 프로젝트 룸에서 제거"""
        room_name = f"project_{project_id}"
        await sio.leave_room(sid, room_name)
        
        # Remove from active sessions
        if project_id in self.active_sessions:
            if sid in self.active_sessions[project_id]:
                self.active_sessions[project_id].remove(sid)
        
        # Remove user session
        if user_id in self.user_sessions:
            del self.user_sessions[user_id]
        
        print(f"User {user_id} left project {project_id} room")
    
    async def broadcast_to_project(self, project_id: str, event: str, data: Dict[str, Any]):
        """프로젝트 룸의 모든 사용자에게 메시지 브로드캐스트"""
        room_name = f"project_{project_id}"
        await sio.emit(event, data, room=room_name)
        print(f"Broadcasted {event} to project {project_id}: {data}")
    
    async def send_to_user(self, user_id: str, event: str, data: Dict[str, Any]):
        """특정 사용자에게 메시지 전송"""
        if user_id in self.user_sessions:
            sid = self.user_sessions[user_id]
            await sio.emit(event, data, room=sid)
            print(f"Sent {event} to user {user_id}: {data}")
    
    def get_active_users(self, project_id: str) -> int:
        """프로젝트의 활성 사용자 수 반환"""
        return len(self.active_sessions.get(project_id, []))

# Create service instance
websocket_service = WebSocketService()

# Socket.IO event handlers
@sio.event
async def connect(sid, environ):
    """클라이언트 연결"""
    print(f"Client {sid} connected")
    await sio.emit('connected', {'message': 'Connected to AI Dev Orchestrator'}, room=sid)

@sio.event
async def disconnect(sid):
    """클라이언트 연결 해제"""
    print(f"Client {sid} disconnected")
    
    # Clean up sessions
    for project_id, sessions in websocket_service.active_sessions.items():
        if sid in sessions:
            sessions.remove(sid)
    
    # Clean up user sessions
    user_to_remove = None
    for user_id, session_id in websocket_service.user_sessions.items():
        if session_id == sid:
            user_to_remove = user_id
            break
    
    if user_to_remove:
        del websocket_service.user_sessions[user_to_remove]

@sio.event
async def join_project(sid, data):
    """프로젝트 룸 참여"""
    try:
        project_id = data.get('project_id')
        user_id = data.get('user_id')
        
        if not project_id or not user_id:
            await sio.emit('error', {'message': 'project_id and user_id are required'}, room=sid)
            return
        
        await websocket_service.join_project_room(sid, project_id, user_id)
        await sio.emit('joined_project', {
            'project_id': project_id,
            'active_users': websocket_service.get_active_users(project_id)
        }, room=sid)
        
        # Notify other users in the room
        await websocket_service.broadcast_to_project(project_id, 'user_joined', {
            'user_id': user_id,
            'active_users': websocket_service.get_active_users(project_id)
        })
        
    except Exception as e:
        print(f"Error in join_project: {str(e)}")
        await sio.emit('error', {'message': 'Failed to join project'}, room=sid)

@sio.event
async def leave_project(sid, data):
    """프로젝트 룸 떠나기"""
    try:
        project_id = data.get('project_id')
        user_id = data.get('user_id')
        
        if not project_id or not user_id:
            return
        
        await websocket_service.leave_project_room(sid, project_id, user_id)
        
        # Notify other users in the room
        await websocket_service.broadcast_to_project(project_id, 'user_left', {
            'user_id': user_id,
            'active_users': websocket_service.get_active_users(project_id)
        })
        
    except Exception as e:
        print(f"Error in leave_project: {str(e)}")

@sio.event
async def collaboration_message(sid, data):
    """협업 메시지 전송"""
    try:
        project_id = data.get('project_id')
        message = data.get('message')
        user_id = data.get('user_id')
        
        if not all([project_id, message, user_id]):
            await sio.emit('error', {'message': 'Missing required fields'}, room=sid)
            return
        
        # Broadcast message to project room
        await websocket_service.broadcast_to_project(project_id, 'collaboration_message', {
            'project_id': project_id,
            'message': message,
            'user_id': user_id,
            'timestamp': data.get('timestamp')
        })
        
    except Exception as e:
        print(f"Error in collaboration_message: {str(e)}")
        await sio.emit('error', {'message': 'Failed to send message'}, room=sid)

@sio.event
async def collaboration_progress(sid, data):
    """협업 진행 상황 업데이트"""
    try:
        project_id = data.get('project_id')
        progress = data.get('progress')
        current_step = data.get('current_step')
        
        if not project_id:
            return
        
        # Broadcast progress to project room
        await websocket_service.broadcast_to_project(project_id, 'collaboration_progress', {
            'project_id': project_id,
            'progress': progress,
            'current_step': current_step,
            'timestamp': data.get('timestamp')
        })
        
    except Exception as e:
        print(f"Error in collaboration_progress: {str(e)}")

# Export the service for use in other modules
__all__ = ['sio', 'websocket_service']