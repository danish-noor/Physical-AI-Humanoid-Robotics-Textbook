from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from . import Base
from pydantic import BaseModel
from typing import Optional
import uuid


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)
    preferences = Column(String, nullable=True)  # JSON string for user preferences


# Pydantic models for API
class UserCreate(BaseModel):
    email: str
    name: str
    preferences: Optional[str] = None


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str
    updated_at: str
    preferences: Optional[str] = None

    class Config:
        from_attributes = True