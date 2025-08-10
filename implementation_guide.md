# AI 개발팀 오케스트레이터 구현 가이드

## 🚀 프로젝트 구조

```
ai-dev-orchestrator/
├── frontend/                 # Next.js 14 프론트엔드
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── components/      # 재사용 컴포넌트
│   │   ├── lib/            # 유틸리티 함수
│   │   └── types/          # TypeScript 타입
│   ├── public/             # 정적 파일
│   └── package.json
├── backend/                 # FastAPI 백엔드
│   ├── app/
│   │   ├── api/            # API 라우터
│   │   ├── core/           # 핵심 설정
│   │   ├── models/         # 데이터베이스 모델
│   │   ├── services/       # 비즈니스 로직
│   │   └── utils/          # 유틸리티
│   ├── alembic/            # 데이터베이스 마이그레이션
│   └── requirements.txt
├── database/               # 데이터베이스 관련
│   ├── sqlite/            # SQLite (개발용)
│   └── migrations/        # 마이그레이션 스크립트
├── artifacts/             # 생성된 산출물
├── logs/                  # 로그 파일
├── docker-compose.yml     # 개발 환경
├── Dockerfile            # 프로덕션 배포
└── project.json          # 프로젝트 메타데이터
```

## 🛠️ 기술 스택 설정

### 프론트엔드 (Next.js 14)

```bash
# 프로젝트 생성
npx create-next-app@latest frontend --typescript --tailwind --eslint --app

# 필수 의존성 설치
cd frontend
npm install @tanstack/react-query axios socket.io-client
npm install @hookform/resolvers react-hook-form zod
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install lucide-react class-variance-authority clsx tailwind-merge

# 개발 의존성
npm install -D @types/node @types/react @types/react-dom
```

### 백엔드 (FastAPI)

```bash
# 가상환경 생성
python -m venv backend/venv
source backend/venv/bin/activate  # Windows: backend\venv\Scripts\activate

# 필수 패키지 설치
cd backend
pip install fastapi uvicorn sqlalchemy alembic
pip install python-jose[cryptography] passlib[bcrypt]
pip install python-multipart aiofiles
pip install openai python-socketio
pip install pydantic-settings python-dotenv

# requirements.txt 생성
pip freeze > requirements.txt
```

## 📊 데이터베이스 설정

### SQLite 초기 설정

```python
# backend/app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# SQLite 데이터베이스 URL
SQLALCHEMY_DATABASE_URL = "sqlite:///./database/sqlite/app.db"

# PostgreSQL로 마이그레이션 시
# SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/dbname"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}  # SQLite만 필요
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### 모델 정의

```python
# backend/app/models/user.py
from sqlalchemy import Column, String, DateTime, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(100), nullable=False)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
```

### Alembic 마이그레이션 설정

```bash
# 마이그레이션 초기화
cd backend
alembic init alembic

# 첫 번째 마이그레이션 생성
alembic revision --autogenerate -m "Initial migration"

# 마이그레이션 실행
alembic upgrade head
```

## 🔐 인증 시스템 구현

### JWT 토큰 관리

```python
# backend/app/core/security.py
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status

SECRET_KEY = "your-secret-key-here"  # 환경변수로 관리
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials"
            )
        return user_id
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
```

### 인증 미들웨어

```python
# backend/app/core/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_token
from app.models.user import User

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    user_id = verify_token(credentials.credentials)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user
```

## 🤖 AI 협업 시스템

### OpenAI API 연동

```python
# backend/app/services/ai_service.py
import openai
from typing import List, Dict
from app.core.config import settings

openai.api_key = settings.OPENAI_API_KEY

class AICollaborationService:
    def __init__(self):
        self.roles = {
            "PM": "프로젝트 매니저로서 요구사항을 분석하고 우선순위를 정합니다.",
            "BE": "백엔드 개발자로서 서버 아키텍처와 API를 설계합니다.",
            "FE": "프론트엔드 개발자로서 사용자 인터페이스를 설계합니다.",
            # ... 나머지 역할들
        }
    
    async def generate_role_response(
        self, 
        role: str, 
        context: str, 
        previous_messages: List[Dict]
    ) -> str:
        system_prompt = f"""
        당신은 {self.roles[role]}
        
        다음 컨텍스트를 바탕으로 전문적인 의견을 제시하세요:
        {context}
        
        이전 대화 내용을 참고하여 일관성 있는 답변을 해주세요.
        """
        
        messages = [{"role": "system", "content": system_prompt}]
        messages.extend(previous_messages)
        
        response = await openai.ChatCompletion.acreate(
            model="gpt-4",
            messages=messages,
            max_tokens=1000,
            temperature=0.7
        )
        
        return response.choices[0].message.content

    async def orchestrate_collaboration(
        self, 
        project_idea: str, 
        session_id: str
    ) -> Dict:
        """10개 역할의 순차적 협업 진행"""
        collaboration_result = {
            "session_id": session_id,
            "messages": [],
            "decisions": {},
            "artifacts": []
        }
        
        context = f"프로젝트 아이디어: {project_idea}"
        
        for role in self.roles.keys():
            response = await self.generate_role_response(
                role, 
                context, 
                collaboration_result["messages"]
            )
            
            message = {
                "role": role,
                "content": response,
                "timestamp": datetime.utcnow().isoformat()
            }
            
            collaboration_result["messages"].append(message)
            
            # 실시간 업데이트를 위한 WebSocket 전송
            await self.broadcast_message(session_id, message)
        
        return collaboration_result
```

## 🔄 실시간 통신 (Socket.IO)

### 백엔드 WebSocket 서버

```python
# backend/app/services/websocket_service.py
import socketio
from fastapi import FastAPI
from typing import Dict, List

sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins="*"  # 프로덕션에서는 특정 도메인만 허용
)

class WebSocketService:
    def __init__(self):
        self.active_sessions: Dict[str, List[str]] = {}
    
    async def join_project_room(self, sid: str, project_id: str):
        await sio.enter_room(sid, f"project_{project_id}")
        
        if project_id not in self.active_sessions:
            self.active_sessions[project_id] = []
        self.active_sessions[project_id].append(sid)
    
    async def leave_project_room(self, sid: str, project_id: str):
        await sio.leave_room(sid, f"project_{project_id}")
        
        if project_id in self.active_sessions:
            if sid in self.active_sessions[project_id]:
                self.active_sessions[project_id].remove(sid)
    
    async def broadcast_to_project(self, project_id: str, event: str, data: dict):
        await sio.emit(event, data, room=f"project_{project_id}")

websocket_service = WebSocketService()

@sio.event
async def connect(sid, environ):
    print(f"Client {sid} connected")

@sio.event
async def disconnect(sid):
    print(f"Client {sid} disconnected")

@sio.event
async def join_project(sid, data):
    project_id = data.get("project_id")
    if project_id:
        await websocket_service.join_project_room(sid, project_id)
        await sio.emit("joined", {"project_id": project_id}, room=sid)
```

### 프론트엔드 Socket.IO 클라이언트

```typescript
// frontend/src/lib/socket.ts
import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  
  connect(token: string): Socket {
    this.socket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:8000', {
      auth: { token },
      transports: ['websocket']
    });
    
    return this.socket;
  }
  
  joinProject(projectId: string) {
    if (this.socket) {
      this.socket.emit('join_project', { project_id: projectId });
    }
  }
  
  onCollaborationMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on('collaboration_message', callback);
    }
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
```

## 🎨 프론트엔드 컴포넌트

### 프로젝트 리스트 컴포넌트

```tsx
// frontend/src/components/ProjectList.tsx
'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Activity } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  created_at: string;
  updated_at: string;
}

export function ProjectList() {
  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const response = await fetch('/api/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.json();
    }
  });

  if (isLoading) {
    return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </CardHeader>
          <CardContent>
            <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-2/3"></div>
          </CardContent>
        </Card>
      ))}
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">내 프로젝트</h1>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          새 프로젝트
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.projects?.map((project: Project) => (
          <Card key={project.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="flex justify-between items-start">
                <span className="truncate">{project.name}</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  project.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                  project.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' :
                  project.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {project.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {project.description}
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(project.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <Activity className="w-3 h-3 mr-1" />
                  {new Date(project.updated_at).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
```

## 🚀 배포 설정

### Docker 설정

```dockerfile
# Dockerfile
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.11-slim AS backend
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend-builder /app/frontend/dist ./static

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Docker Compose (개발용)

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
      - NEXT_PUBLIC_WS_URL=http://localhost:8000

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
      - ./database:/app/database
    environment:
      - DATABASE_URL=sqlite:///./database/sqlite/app.db
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - SECRET_KEY=${SECRET_KEY}
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_DB=ai_orchestrator
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

## 📝 다음 단계

1. **개발 환경 설정**: 위 가이드에 따라 로컬 개발 환경 구축
2. **기본 인증 구현**: 회원가입/로그인 기능 완성
3. **프로젝트 CRUD**: 프로젝트 생성/조회/수정/삭제 구현
4. **AI 협업 시스템**: OpenAI API 연동 및 10개 역할 구현
5. **실시간 기능**: WebSocket을 통한 실시간 협업 구현
6. **산출물 관리**: 문서 생성/편집/버전 관리 구현
7. **테스트 작성**: 단위 테스트 및 통합 테스트
8. **배포 준비**: 프로덕션 환경 설정 및 배포

이 가이드를 따라 단계별로 구현하면 완전한 AI 개발팀 오케스트레이터 시스템을 구축할 수 있습니다!