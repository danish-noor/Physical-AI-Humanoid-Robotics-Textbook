from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import and_
from ..models.textbook import Textbook, TextbookStatus, TextbookCreate, TextbookUpdate
from ..models.source_content import SourceContent
from ..models.content_block import ContentBlock
from ..models.generation import GenerationParameters
from ..models.user import User
from ..logging_config import log_exception, log_info
import uuid
from datetime import datetime


class TextbookService:
    """Service for handling textbook operations"""

    def __init__(self, db: Session):
        self.db = db

    def create_textbook(self, textbook_data: TextbookCreate, user_id: str) -> Textbook:
        """Create a new textbook with initial status as draft"""
        try:
            # Create the textbook
            textbook = Textbook(
                title=textbook_data.title,
                description=textbook_data.description,
                status=TextbookStatus.draft,
                user_id=user_id
            )
            self.db.add(textbook)
            self.db.flush()  # Get the ID without committing

            # Create generation parameters if provided
            if textbook_data.parameters:
                gen_params = GenerationParameters(
                    textbook_id=textbook.id,
                    target_audience=textbook_data.parameters.get('target_audience', 'university'),
                    difficulty_level=textbook_data.parameters.get('difficulty_level', 3),
                    subject_focus=textbook_data.parameters.get('subject_focus'),
                    estimated_length=textbook_data.parameters.get('estimated_length'),
                    formatting_preferences=str(textbook_data.parameters.get('formatting_preferences', {})),
                    ai_model_preferences=str(textbook_data.parameters.get('ai_model_preferences', {}))
                )
                self.db.add(gen_params)

            # Link source content to textbook
            for content_id in textbook_data.source_content_ids:
                source_content = self.db.query(SourceContent).filter(
                    SourceContent.id == content_id,
                    SourceContent.user_id == user_id
                ).first()
                if source_content:
                    source_content.textbook_id = textbook.id

            self.db.commit()
            self.db.refresh(textbook)

            log_info(f"Created textbook {textbook.id} for user {user_id}", {
                "title": textbook.title,
                "status": textbook.status.value
            })

            return textbook
        except Exception as e:
            self.db.rollback()
            log_exception(e, f"Creating textbook for user {user_id}")
            raise

    def get_textbook(self, textbook_id: str, user_id: str) -> Optional[Textbook]:
        """Get a textbook by ID for a specific user"""
        try:
            textbook = self.db.query(Textbook).filter(
                Textbook.id == textbook_id,
                Textbook.user_id == user_id
            ).first()

            log_info(f"Retrieved textbook {textbook_id} for user {user_id}", {
                "title": textbook.title if textbook else None,
                "status": textbook.status.value if textbook else None
            })

            return textbook
        except Exception as e:
            log_exception(e, f"Retrieving textbook {textbook_id} for user {user_id}")
            raise

    def get_user_textbooks(self, user_id: str, limit: int = 10, offset: int = 0) -> List[Textbook]:
        """Get all textbooks for a specific user"""
        try:
            textbooks = self.db.query(Textbook).filter(
                Textbook.user_id == user_id
            ).order_by(Textbook.created_at.desc()).offset(offset).limit(limit).all()

            log_info(f"Retrieved {len(textbooks)} textbooks for user {user_id}")

            return textbooks
        except Exception as e:
            log_exception(e, f"Retrieving textbooks for user {user_id}")
            raise

    def update_textbook(self, textbook_id: str, update_data: TextbookUpdate, user_id: str) -> Optional[Textbook]:
        """Update a textbook's information"""
        try:
            textbook = self.db.query(Textbook).filter(
                Textbook.id == textbook_id,
                Textbook.user_id == user_id
            ).first()

            if not textbook:
                return None

            # Update fields if provided
            if update_data.title is not None:
                textbook.title = update_data.title
            if update_data.description is not None:
                textbook.description = update_data.description

            textbook.updated_at = datetime.utcnow()
            self.db.commit()
            self.db.refresh(textbook)

            log_info(f"Updated textbook {textbook_id} for user {user_id}", {
                "title": textbook.title,
                "status": textbook.status.value
            })

            return textbook
        except Exception as e:
            self.db.rollback()
            log_exception(e, f"Updating textbook {textbook_id} for user {user_id}")
            raise

    def delete_textbook(self, textbook_id: str, user_id: str) -> bool:
        """Delete a textbook"""
        try:
            textbook = self.db.query(Textbook).filter(
                Textbook.id == textbook_id,
                Textbook.user_id == user_id
            ).first()

            if not textbook:
                return False

            self.db.delete(textbook)
            self.db.commit()

            log_info(f"Deleted textbook {textbook_id} for user {user_id}")

            return True
        except Exception as e:
            self.db.rollback()
            log_exception(e, f"Deleting textbook {textbook_id} for user {user_id}")
            raise

    def update_textbook_status(self, textbook_id: str, status: TextbookStatus, user_id: str) -> Optional[Textbook]:
        """Update the status of a textbook"""
        try:
            textbook = self.db.query(Textbook).filter(
                Textbook.id == textbook_id,
                Textbook.user_id == user_id
            ).first()

            if not textbook:
                return None

            textbook.status = status
            textbook.updated_at = datetime.utcnow()
            self.db.commit()
            self.db.refresh(textbook)

            log_info(f"Updated status for textbook {textbook_id} to {status.value} for user {user_id}")

            return textbook
        except Exception as e:
            self.db.rollback()
            log_exception(e, f"Updating status for textbook {textbook_id} for user {user_id}")
            raise

    def set_textbook_content(self, textbook_id: str, content_blocks: List[dict], user_id: str) -> Optional[Textbook]:
        """Set content for a textbook by creating content blocks"""
        try:
            textbook = self.db.query(Textbook).filter(
                Textbook.id == textbook_id,
                Textbook.user_id == user_id
            ).first()

            if not textbook:
                return None

            # Delete existing content blocks
            for block in textbook.content_blocks:
                self.db.delete(block)

            # Create new content blocks
            for i, block_data in enumerate(content_blocks):
                content_block = ContentBlock(
                    textbook_id=textbook.id,
                    content_type=block_data.get('content_type', 'paragraph'),
                    title=block_data.get('title'),
                    content=block_data.get('content', ''),
                    position=i,
                    metadata_info=str(block_data.get('metadata', {}))
                )
                self.db.add(content_block)

            # Update status to completed
            textbook.status = TextbookStatus.completed
            textbook.updated_at = datetime.utcnow()
            self.db.commit()
            self.db.refresh(textbook)

            log_info(f"Set content for textbook {textbook_id}, created {len(content_blocks)} blocks for user {user_id}")

            return textbook
        except Exception as e:
            self.db.rollback()
            log_exception(e, f"Setting content for textbook {textbook_id} for user {user_id}")
            raise