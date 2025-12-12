from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from . import Base
from pydantic import BaseModel
from typing import Optional
import uuid


class GenerationParameters(Base):
    __tablename__ = "generation_parameters"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    textbook_id = Column(String, ForeignKey("textbooks.id"), nullable=False, unique=True)
    target_audience = Column(String, nullable=False)  # elementary, high_school, university, professional
    difficulty_level = Column(Integer, nullable=False)  # 1-5 scale
    subject_focus = Column(String, nullable=True)
    estimated_length = Column(Integer, nullable=True)  # estimated number of pages
    formatting_preferences = Column(String, nullable=True)  # JSON string for styling/layout
    ai_model_preferences = Column(String, nullable=True)  # JSON string for AI model settings
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    textbook = relationship("Textbook", back_populates="generation_parameters")


# Pydantic models for API
class GenerationParametersCreate(BaseModel):
    target_audience: str  # elementary, high_school, university, professional
    difficulty_level: int  # 1-5 scale
    subject_focus: Optional[str] = None
    estimated_length: Optional[int] = None
    formatting_preferences: Optional[str] = None
    ai_model_preferences: Optional[str] = None


class GenerationParametersUpdate(BaseModel):
    target_audience: Optional[str] = None
    difficulty_level: Optional[int] = None
    subject_focus: Optional[str] = None
    estimated_length: Optional[int] = None
    formatting_preferences: Optional[str] = None
    ai_model_preferences: Optional[str] = None


class GenerationParametersResponse(BaseModel):
    id: str
    textbook_id: str
    target_audience: str
    difficulty_level: int
    subject_focus: Optional[str]
    estimated_length: Optional[int]
    formatting_preferences: Optional[str]
    ai_model_preferences: Optional[str]
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# Add relationship to Textbook model
from .textbook import Textbook  # Import here to avoid circular import
Textbook.generation_parameters = relationship("GenerationParameters", back_populates="textbook", uselist=False)