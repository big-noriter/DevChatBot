from sqlalchemy import Column, String, DateTime, Text, Enum, ForeignKey, Integer
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from app.core.database import Base

class ArtifactType(str, enum.Enum):
    PRD = "PRD"
    SRS = "SRS"
    FSD = "FSD"
    ERD = "ERD"
    API = "API"
    WF = "WF"
    POLICY = "POLICY"
    BIZ = "BIZ"
    INV = "INV"
    UI = "UI"

class Artifact(Base):
    __tablename__ = "artifacts"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"), nullable=False)
    type = Column(Enum(ArtifactType), nullable=False)
    title = Column(String(300), nullable=False)
    body_json = Column(JSON, nullable=True)
    body_md = Column(Text, nullable=True)
    version = Column(Integer, default=1, nullable=False)
    created_by = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    project = relationship("Project", backref="artifacts")
    creator = relationship("User", backref="created_artifacts")
    
    def to_dict(self):
        return {
            "id": self.id,
            "project_id": self.project_id,
            "type": self.type.value if self.type else None,
            "title": self.title,
            "body_json": self.body_json,
            "body_md": self.body_md,
            "version": self.version,
            "created_by": self.created_by,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }