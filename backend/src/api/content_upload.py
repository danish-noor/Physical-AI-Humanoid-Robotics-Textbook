from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from ..database import get_db
from ..models.source_content import SourceContentCreate, SourceContentResponse
from ..services.content_processing import ContentProcessingService
from ..utils.file_storage import file_storage
from ..models.user import UserResponse
from ..models.source_content import SourceContent
from ..logging_config import log_exception, log_info
from ..auth import get_current_user  # Placeholder for auth implementation


router = APIRouter(prefix="/api/textbook-generation", tags=["content-upload"])


@router.post("/source-content/upload", response_model=SourceContentResponse, status_code=201)
async def upload_source_content(
    file: UploadFile = File(...),
    description: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Upload source content for textbook generation
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"  # This would come from the authenticated user

        # Validate file type
        allowed_types = [
            'text/plain', 'text/markdown', 'text/html',
            'application/pdf', 'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]

        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"File type not allowed. Allowed types: {', '.join(allowed_types)}"
            )

        # Save file to storage
        file_path = file_storage.save_upload_file(file, "source_content")

        # Create source content record
        source_content = SourceContent(
            filename=file.filename,
            content_type=file.content_type,
            content_url=file_path,
            user_id=user_id
        )
        db.add(source_content)
        db.commit()
        db.refresh(source_content)

        # Process content to extract text
        content_processing_service = ContentProcessingService()
        try:
            extracted_text = content_processing_service.extract_text_from_file(
                file_path,
                file.content_type
            )
            source_content.content_text = extracted_text
            db.commit()
            db.refresh(source_content)
        except Exception as e:
            log_exception(e, f"Extracting text from uploaded file {file.filename}")
            # Continue even if text extraction fails

        log_info(f"Uploaded source content {source_content.id}", {
            "filename": file.filename,
            "content_type": file.content_type,
            "user_id": user_id
        })

        return SourceContentResponse(
            id=source_content.id,
            filename=source_content.filename,
            content_type=source_content.content_type,
            content_url=source_content.content_url,
            content_text=source_content.content_text,
            created_at=source_content.created_at.isoformat(),
            updated_at=source_content.updated_at.isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, "Uploading source content")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/source-content/{content_id}", response_model=SourceContentResponse)
async def get_source_content(
    content_id: str,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Get source content details by ID
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"

        source_content = db.query(SourceContent).filter(
            SourceContent.id == content_id,
            SourceContent.user_id == user_id
        ).first()

        if not source_content:
            raise HTTPException(status_code=404, detail="Source content not found")

        return SourceContentResponse(
            id=source_content.id,
            filename=source_content.filename,
            content_type=source_content.content_type,
            content_url=source_content.content_url,
            content_text=source_content.content_text,
            created_at=source_content.created_at.isoformat(),
            updated_at=source_content.updated_at.isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Retrieving source content {content_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/source-content")
async def list_source_content(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    List source content for the current user
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"

        source_contents = db.query(SourceContent).filter(
            SourceContent.user_id == user_id
        ).offset(skip).limit(limit).all()

        return {
            "items": [
                SourceContentResponse(
                    id=sc.id,
                    filename=sc.filename,
                    content_type=sc.content_type,
                    content_url=sc.content_url,
                    content_text=sc.content_text,
                    created_at=sc.created_at.isoformat(),
                    updated_at=sc.updated_at.isoformat()
                ) for sc in source_contents
            ],
            "total": db.query(SourceContent).filter(SourceContent.user_id == user_id).count(),
            "skip": skip,
            "limit": limit
        }
    except Exception as e:
        log_exception(e, "Listing source content")
        raise HTTPException(status_code=500, detail="Internal server error")


