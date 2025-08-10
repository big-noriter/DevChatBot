from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class NotificationCreate(BaseModel):
    type: str = "info"
    title: str
    message: str
    metadata: Optional[Dict[str, Any]] = None

class NotificationResponse(BaseModel):
    id: str
    type: str
    title: str
    message: str
    read: bool
    created_at: str
    metadata: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

class NotificationUpdate(BaseModel):
    read: Optional[bool] = None