from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base
from pydantic import BaseModel
from typing import Optional, List
import uuid
from enum import Enum as PyEnum


class TextbookStatus(PyEnum):
    draft = "draft"
    generating = "generating"
    completed = "completed"
    failed = "failed"


class Textbook(Base):
    __tablename__ = "textbooks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)
    status = Column(Enum(TextbookStatus), nullable=False, default=TextbookStatus.draft)
    generated_content_url = Column(String, nullable=True)
    export_formats = Column(String, nullable=True)  # JSON string for export formats
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    # Relationships
    user = relationship("User", back_populates="textbooks")
    content_blocks = relationship("ContentBlock", back_populates="textbook", cascade="all, delete-orphan")
    generation_parameters = relationship("GenerationParameters", back_populates="textbook", uselist=False, cascade="all, delete-orphan")


# Pydantic models for API
class TextbookCreate(BaseModel):
    title: str
    description: Optional[str] = None
    source_content_ids: List[str]
    parameters: Optional[dict] = None


class TextbookUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None


class TextbookResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    status: str
    created_at: str
    updated_at: str
    generated_content_url: Optional[str]
    export_formats: Optional[str]
    user_id: str

    class Config:
        from_attributes = True


# Add relationship to User model
from .user import User  # Import here to avoid circular import
User.textbooks = relationship("Textbook", order_by=Textbook.created_at, back_populates="user")