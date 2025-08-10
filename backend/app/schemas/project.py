from pydantic import BaseModel, validator
from typing import Optional, List, Dict, Any
from datetime import datetime

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    founder_input: str
    
    @validator('name')
    def validate_name(cls, v):
        if len(v.strip()) < 1:
            raise ValueError('프로젝트 이름을 입력해주세요')
        if len(v.strip()) > 200:
            raise ValueError('프로젝트 이름은 200자 이하여야 합니다')
        return v.strip()
    
    @validator('founder_input')
    def validate_founder_input(cls, v):
        if len(v.strip()) < 10:
            raise ValueError('아이디어는 최소 10자 이상 입력해주세요')
        if len(v.strip()) > 5000:
            raise ValueError('아이디어는 5000자 이하여야 합니다')
        return v.strip()

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

class ProjectResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    founder_input: str
    status: str
    owner_id: str
    project_json: Optional[Dict[str, Any]]
    progress: int
    created_at: str
    updated_at: str
    artifacts_count: Optional[int] = 0
    
    class Config:
        from_attributes = True

class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total: int
    limit: int
    offset: int