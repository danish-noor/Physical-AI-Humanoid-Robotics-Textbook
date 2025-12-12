from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base
from pydantic import BaseModel
from typing import Optional
import uuid


class SourceContent(Base):
    __tablename__ = "source_content"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    textbook_id = Column(String, ForeignKey("textbooks.id"), nullable=True)  # Linked after generation
    filename = Column(String, nullable=False)
    content_type = Column(String, nullable=True)  # MIME type
    content_url = Column(String, nullable=True)  # URL to stored content
    content_text = Column(Text, nullable=True)  # Extracted text from uploaded content
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    user = relationship("User", back_populates="source_content")
    textbook = relationship("Textbook", back_populates="source_content")


# Pydantic models for API
class SourceContentCreate(BaseModel):
    filename: str
    content_type: Optional[str] = None
    content_url: Optional[str] = None
    content_text: Optional[str] = None
    description: Optional[str] = None


class SourceContentResponse(BaseModel):
    id: str
    filename: str
    content_type: Optional[str]
    content_url: Optional[str]
    content_text: Optional[str]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# Add relationship to User and Textbook models
from .user import User  # Import here to avoid circular import
from .textbook import Textbook  # Import here to avoid circular import
User.source_content = relationship("SourceContent", order_by=SourceContent.created_at, back_populates="user")
Textbook.source_content = relationship("SourceContent", back_populates="textbook")