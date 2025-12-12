from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional
import uuid
from datetime import datetime, timedelta
import pytz
from fastapi.responses import FileResponse
from ..database import get_db
from ..models.textbook import Textbook, TextbookStatus
from ..models.user import UserResponse
from ..services.export_service import ExportService, ProgressTracker
from ..services.textbook_service import TextbookService
from ..logging_config import log_exception, log_info
from ..auth import get_current_user  # Placeholder for auth implementation


router = APIRouter(prefix="/api/textbook-generation", tags=["export"])


# Global progress tracker for demo purposes
progress_tracker = ProgressTracker()
export_service = ExportService()


@router.post("/textbooks/{textbook_id}/export")
async def export_textbook(
    textbook_id: str,
    format_type: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user)  # Placeholder
):
    """
    Export textbook in specified format
    """
    try:
        # For demo purposes, using a mock user ID
        user_id = "mock_user_id"

        # Validate format
        if not export_service.validate_export_format(format_type):
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported format: {format_type}. Supported formats: pdf, html, epub"
            )

        # Get the textbook
        textbook_service = TextbookService(db)
        textbook = textbook_service.get_textbook(textbook_id, user_id)

        if not textbook:
            raise HTTPException(status_code=404, detail="Textbook not found")

        if textbook.status != TextbookStatus.completed:
            raise HTTPException(status_code=400, detail="Textbook must be completed before export")

        # Start background export task
        export_id = str(uuid.uuid4())
        background_tasks.add_task(
            perform_export,
            export_id,
            textbook_id,
            format_type,
            user_id,
            db
        )

        # Track progress
        progress_tracker.start_export(export_id, 3)  # 3 steps: prepare, convert, finalize

        # Estimate completion time (15 minutes from now as an example)
        estimated_completion = datetime.now(pytz.utc) + timedelta(minutes=15)
        return {
            "export_id": export_id,
            "status": "started",
            "format": format_type,
            "estimated_completion": estimated_completion.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Starting export for textbook {textbook_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def perform_export(export_id: str, textbook_id: str, format_type: str, user_id: str, db: Session):
    """
    Background task to perform the actual export
    """
    try:
        # Get the textbook
        textbook_service = TextbookService(db)
        textbook = textbook_service.get_textbook(textbook_id, user_id)

        if not textbook:
            progress_tracker.fail_export(export_id, "Textbook not found")
            return

        # Update progress: preparing
        progress_tracker.update_progress(export_id, 1, "Preparing export")

        # Perform export
        progress_tracker.update_progress(export_id, 2, "Converting to format")
        file_path = export_service.export_textbook(textbook, format_type)

        # Update progress: completed
        progress_tracker.update_progress(export_id, 3, "Export completed")
        progress_tracker.complete_export(export_id, file_path)

        # Update textbook with export info
        export_formats = textbook.export_formats or "[]"
        import json
        formats_list = json.loads(export_formats) if export_formats.startswith('[') else []
        if format_type.upper() not in formats_list:
            formats_list.append(format_type.upper())
            textbook.export_formats = json.dumps(formats_list)
            db.commit()

        log_info(f"Completed export for textbook {textbook_id}", {
            "export_id": export_id,
            "format": format_type,
            "file_path": file_path
        })
    except Exception as e:
        log_exception(e, f"Performing export {export_id} for textbook {textbook_id}")
        progress_tracker.fail_export(export_id, str(e))


@router.get("/export/{export_id}/status")
async def get_export_status(export_id: str):
    """
    Get status of an export operation
    """
    try:
        progress = progress_tracker.get_progress(export_id)

        if not progress:
            raise HTTPException(status_code=404, detail="Export operation not found")

        return {
            "export_id": export_id,
            "status": progress["status"],
            "progress_percentage": progress["progress_percentage"],
            "current_step": progress.get("current_message", ""),
            "result_path": progress.get("result_path", ""),
            "error_message": progress.get("error_message", "")
        }
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Getting export status for {export_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/export/{export_id}/download")
async def download_export(export_id: str):
    """
    Download the exported file
    """
    try:
        progress = progress_tracker.get_progress(export_id)

        if not progress:
            raise HTTPException(status_code=404, detail="Export operation not found")

        if progress["status"] != "completed":
            raise HTTPException(status_code=400, detail="Export not completed yet")

        result_path = progress.get("result_path")
        if not result_path or not os.path.exists(result_path):
            raise HTTPException(status_code=404, detail="Exported file not found")

        return FileResponse(
            path=result_path,
            media_type='application/octet-stream',
            filename=os.path.basename(result_path)
        )
    except HTTPException:
        raise
    except Exception as e:
        log_exception(e, f"Downloading export {export_id}")
        raise HTTPException(status_code=500, detail="Internal server error")


# Import at the end to avoid circular imports
import os