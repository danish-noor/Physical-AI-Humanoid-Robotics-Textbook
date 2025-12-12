from sqlalchemy import Column, Integer, String, Text, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base
from pydantic import BaseModel
from typing import Optional
import uuid
from enum import Enum as PyEnum


class ContentBlockType(PyEnum):
    chapter = "chapter"
    section = "section"
    subsection = "subsection"
    paragraph = "paragraph"


class ContentBlock(Base):
    __tablename__ = "content_blocks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    textbook_id = Column(String, ForeignKey("textbooks.id"), nullable=False)
    content_type = Column(Enum(ContentBlockType), nullable=False)
    title = Column(String, nullable=True)
    content = Column(Text, nullable=False)
    position = Column(Integer, nullable=False, default=0)
    metadata_info = Column(String, nullable=True)  # JSON string for additional formatting info
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    textbook = relationship("Textbook", back_populates="content_blocks")


# Pydantic models for API
class ContentBlockCreate(BaseModel):
    content_type: str
    title: Optional[str] = None
    content: str
    position: int = 0
    metadata_info: Optional[str] = None


class ContentBlockUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    position: Optional[int] = None
    metadata_info: Optional[str] = None


class ContentBlockResponse(BaseModel):
    id: str
    textbook_id: str
    content_type: str
    title: Optional[str]
    content: str
    position: int
    metadata_info: Optional[str]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# Add relationship to Textbook model
from .textbook import Textbook  # Import here to avoid circular import
Textbook.content_blocks = relationship("ContentBlock", order_by=ContentBlock.position, back_populates="textbook")