from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
import asyncio
import uuid
from datetime import datetime, timedelta
import pytz
from ..database import get_db
from ..models.textbook import TextbookCreate, TextbookResponse, TextbookStatus
from ..models.user import UserResponse
from ..services.textbook_service import TextbookService
from ..services.ai_service import AIGenerationService
from ..services.content_processing import ContentProcessingService
from ..models.source_content import SourceContent
from ..models.generation import GenerationParameters
from ..logging_config import log_exception, log_info
from ..auth import get_current_user  # Placeholder for auth implementation


router = APIRouter(prefix="/api/textbook-generation", tags=["textbook-generation"])


@router.post("/textbooks", response_model=TextbookResponse, status_code=201)
async def create_textbook(
    textbook_data: TextbookCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Create a new textbook generation request
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"  # This would come from the authenticated user

        # Create the textbook with draft status
        textbook_service = TextbookService(db)
        textbook = textbook_service.create_textbook(textbook_data, user_id)

        # Schedule background generation task
        background_tasks.add_task(
            generate_textbook_content,
            textbook.id,
            textbook_data.source_content_ids,
            textbook_data.parameters or {},
            user_id,
            db
        )

        # Update status to generating
        updated_textbook = textbook_service.update_textbook_status(
            textbook.id,
            TextbookStatus.generating,
            user_id
        )

        log_info(f"Created textbook generation request {textbook.id}", {
            "user_id": user_id,
            "title": textbook.title,
            "source_content_count": len(textbook_data.source_content_ids)
        })

        return TextbookResponse(
            id=updated_textbook.id,
            title=updated_textbook.title,
            description=updated_textbook.description,
            status=updated_textbook.status.value,
            created_at=updated_textbook.created_at.isoformat(),
            updated_at=updated_textbook.updated_at.isoformat(),
            generated_content_url=updated_textbook.generated_content_url,
            export_formats=updated_textbook.export_formats,
            user_id=updated_textbook.user_id
        )
    except Exception as e:
        log_exception(e, "Creating textbook")
        raise HTTPException(status_code=500, detail="Internal server error")


async def generate_textbook_content(
    textbook_id: str,
    source_content_ids: List[str],
    parameters: dict,
    user_id: str,
    db: Session
):
    """
    Background task to generate textbook content using AI
    """
    try:
        # Get the source content
        content_processing_service = ContentProcessingService()
        ai_service = AIGenerationService()
        textbook_service = TextbookService(db)

        # Fetch source content from database
        source_contents = db.query(SourceContent).filter(
            SourceContent.id.in_(source_content_ids),
            SourceContent.user_id == user_id
        ).all()

        # Extract text from source content
        source_texts = []
        for content in source_contents:
            if content.content_text:
                source_texts.append(content.content_text)
            elif content.content_url:
                text = content_processing_service.extract_text_from_file(
                    content.content_url,
                    content.content_type or "text/plain"
                )
                source_texts.append(text)

        # Generate content using AI
        generated_content = ai_service.generate_textbook_content_with_api(
            source_texts,
            GenerationParameters(
                target_audience=parameters.get('target_audience', 'university'),
                difficulty_level=parameters.get('difficulty_level', 3),
                subject_focus=parameters.get('subject_focus'),
                estimated_length=parameters.get('estimated_length'),
                formatting_preferences=str(parameters.get('formatting_preferences', {})),
                ai_model_preferences=str(parameters.get('ai_model_preferences', {})),
                textbook_id=textbook_id,
                id=str(uuid.uuid4())
            )
        )

        # Update textbook with generated content
        updated_textbook = textbook_service.set_textbook_content(textbook_id, generated_content, user_id)

        log_info(f"Completed textbook generation for {textbook_id}", {
            "user_id": user_id,
            "content_blocks_count": len(generated_content)
        })
    except Exception as e:
        log_exception(e, f"Generating content for textbook {textbook_id}")
        # Update status to failed
        try:
            textbook_service = TextbookService(db)
            textbook_service.update_textbook_status(textbook_id, TextbookStatus.failed, user_id)
        except:
            pass  # If we can't update status, just continue


@router.get("/textbooks/{textbook_id}", response_model=TextbookResponse)
async def get_textbook(
    textbook_id: str,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Get textbook details by ID
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"

        textbook_service = TextbookService(db)
        textbook = textbook_service.get_textbook(textbook_id, user_id)

        if not textbook:
            raise HTTPException(status_code=404, detail="Textbook not found")

        return TextbookResponse(
            id=textbook.id,
            title=textbook.title,
            description=textbook.description,
            status=textbook.status.value,
            created_at=textbook.created_at.isoformat(),
            updated_at=textbook.updated_at.isoformat(),
            generated_content_url=textbook.generated_content_url,
            export_formats=textbook.export_formats,
            user_id=textbook.user_id
        )
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Retrieving textbook {textbook_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/textbooks/{textbook_id}/progress")
async def get_generation_progress(
    textbook_id: str,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Get progress of textbook generation
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"

        textbook_service = TextbookService(db)
        textbook = textbook_service.get_textbook(textbook_id, user_id)

        if not textbook:
            raise HTTPException(status_code=404, detail="Textbook not found")

        # In a real implementation, this would track actual progress
        # For now, we'll return a simulated progress based on status
        progress_info = {
            "status": textbook.status.value,
            "progress_percentage": 0,
            "current_step": "Initializing",
            "estimated_completion": None
        }

        if textbook.status == TextbookStatus.draft:
            progress_info.update({
                "progress_percentage": 0,
                "current_step": "Draft"
            })
        elif textbook.status == TextbookStatus.generating:
            # Estimate completion time (30 minutes from now as an example)
            estimated_completion = datetime.now(pytz.utc) + timedelta(minutes=30)
            progress_info.update({
                "progress_percentage": 50,
                "current_step": "Generating content",
                "estimated_completion": estimated_completion.isoformat()
            })
        elif textbook.status == TextbookStatus.completed:
            progress_info.update({
                "progress_percentage": 100,
                "current_step": "Completed"
            })
        elif textbook.status == TextbookStatus.failed:
            progress_info.update({
                "progress_percentage": 0,
                "current_step": "Failed"
            })

        return progress_info
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Getting progress for textbook {textbook_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


