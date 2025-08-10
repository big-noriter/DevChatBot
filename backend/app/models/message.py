from sqlalchemy import Column, String, DateTime, Text, Enum, ForeignKey
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from app.core.database import Base

class AIRole(str, enum.Enum):
    PM = "PM"
    BE = "BE"
    FE = "FE"
    OPS = "OPS"
    DATA = "DATA"
    MKT = "MKT"
    INV = "INV"
    DES = "DES"
    LEGAL = "LEGAL"
    CA = "CA"

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"), nullable=False)
    role = Column(Enum(AIRole), nullable=False)
    content = Column(Text, nullable=False)
    decisions = Column(JSON, nullable=True)
    session_id = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    project = relationship("Project", backref="messages")
    
    def to_dict(self):
        return {
            "id": self.id,
            "project_id": self.project_id,
            "role": self.role.value if self.role else None,
            "content": self.content,
            "decisions": self.decisions,
            "session_id": self.session_id,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }