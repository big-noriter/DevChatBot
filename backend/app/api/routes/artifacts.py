from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.core.database import get_db
from app.models.user import User
from app.models.artifact import Artifact, ArtifactType
from app.api.deps import get_current_user, get_project_with_permission

router = APIRouter()

@router.get("/{project_id}/artifacts")
async def get_artifacts(
    project_id: str,
    type: Optional[str] = Query(None, description="산출물 타입 필터"),
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """프로젝트의 산출물 목록 조회"""
    query = db.query(Artifact).filter(Artifact.project_id == project_id)
    
    # Apply type filter
    if type and type != "all":
        try:
            artifact_type = ArtifactType(type)
            query = query.filter(Artifact.type == artifact_type)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="올바르지 않은 산출물 타입입니다"
            )
    
    artifacts = query.order_by(Artifact.updated_at.desc()).all()
    
    return {
        "artifacts": [artifact.to_dict() for artifact in artifacts],
        "total": len(artifacts)
    }

@router.get("/{project_id}/artifacts/{artifact_id}")
async def get_artifact(
    project_id: str,
    artifact_id: str,
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """특정 산출물 상세 조회"""
    artifact = db.query(Artifact).filter(
        Artifact.id == artifact_id,
        Artifact.project_id == project_id
    ).first()
    
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="산출물을 찾을 수 없습니다"
        )
    
    return artifact.to_dict()

@router.get("/{project_id}/artifacts/{artifact_id}/versions")
async def get_artifact_versions(
    project_id: str,
    artifact_id: str,
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """산출물의 버전 히스토리 조회"""
    # Get the artifact to check if it exists
    artifact = db.query(Artifact).filter(
        Artifact.id == artifact_id,
        Artifact.project_id == project_id
    ).first()
    
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="산출물을 찾을 수 없습니다"
        )
    
    # Get all versions of the same type for this project
    versions = db.query(Artifact).filter(
        Artifact.project_id == project_id,
        Artifact.type == artifact.type
    ).order_by(Artifact.version.desc()).all()
    
    return [
        {
            "id": version.id,
            "version": version.version,
            "title": version.title,
            "created_at": version.created_at.isoformat() if version.created_at else None,
            "updated_at": version.updated_at.isoformat() if version.updated_at else None
        }
        for version in versions
    ]

@router.post("/{project_id}/artifacts")
async def create_artifact(
    project_id: str,
    artifact_data: dict,
    current_user: User = Depends(get_current_user),
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """새 산출물 생성"""
    try:
        artifact_type = ArtifactType(artifact_data.get("type"))
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="올바르지 않은 산출물 타입입니다"
        )
    
    # Get next version number
    latest_version = db.query(Artifact).filter(
        Artifact.project_id == project_id,
        Artifact.type == artifact_type
    ).order_by(Artifact.version.desc()).first()
    
    next_version = (latest_version.version + 1) if latest_version else 1
    
    # Create new artifact
    new_artifact = Artifact(
        project_id=project_id,
        type=artifact_type,
        title=artifact_data.get("title", f"{artifact_type.value} v{next_version}"),
        body_json=artifact_data.get("body_json"),
        body_md=artifact_data.get("body_md"),
        version=next_version,
        created_by=current_user.id
    )
    
    db.add(new_artifact)
    db.commit()
    db.refresh(new_artifact)
    
    return new_artifact.to_dict()

@router.patch("/{project_id}/artifacts/{artifact_id}")
async def update_artifact(
    project_id: str,
    artifact_id: str,
    artifact_data: dict,
    current_user: User = Depends(get_current_user),
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """산출물 수정"""
    artifact = db.query(Artifact).filter(
        Artifact.id == artifact_id,
        Artifact.project_id == project_id
    ).first()
    
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="산출물을 찾을 수 없습니다"
        )
    
    # Update fields
    if "title" in artifact_data:
        artifact.title = artifact_data["title"]
    if "body_json" in artifact_data:
        artifact.body_json = artifact_data["body_json"]
    if "body_md" in artifact_data:
        artifact.body_md = artifact_data["body_md"]
    
    db.commit()
    db.refresh(artifact)
    
    return artifact.to_dict()

@router.post("/{project_id}/artifacts/{artifact_id}/version")
async def create_artifact_version(
    project_id: str,
    artifact_id: str,
    current_user: User = Depends(get_current_user),
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """산출물의 새 버전 생성"""
    original_artifact = db.query(Artifact).filter(
        Artifact.id == artifact_id,
        Artifact.project_id == project_id
    ).first()
    
    if not original_artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="산출물을 찾을 수 없습니다"
        )
    
    # Get next version number
    latest_version = db.query(Artifact).filter(
        Artifact.project_id == project_id,
        Artifact.type == original_artifact.type
    ).order_by(Artifact.version.desc()).first()
    
    next_version = latest_version.version + 1
    
    # Create new version
    new_version = Artifact(
        project_id=project_id,
        type=original_artifact.type,
        title=f"{original_artifact.title} v{next_version}",
        body_json=original_artifact.body_json,
        body_md=original_artifact.body_md,
        version=next_version,
        created_by=current_user.id
    )
    
    db.add(new_version)
    db.commit()
    db.refresh(new_version)
    
    return new_version.to_dict()

@router.delete("/{project_id}/artifacts/{artifact_id}")
async def delete_artifact(
    project_id: str,
    artifact_id: str,
    project = Depends(get_project_with_permission),
    db: Session = Depends(get_db)
):
    """산출물 삭제"""
    artifact = db.query(Artifact).filter(
        Artifact.id == artifact_id,
        Artifact.project_id == project_id
    ).first()
    
    if not artifact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="산출물을 찾을 수 없습니다"
        )
    
    db.delete(artifact)
    db.commit()
    
    return {"message": "산출물이 삭제되었습니다"}