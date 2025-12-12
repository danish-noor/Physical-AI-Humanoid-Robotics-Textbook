import os
import uuid
from pathlib import Path
from typing import Optional, BinaryIO
from fastapi import UploadFile
import shutil


class FileStorage:
    """File storage utility for handling textbook content and generated files"""

    def __init__(self, storage_path: str = "./storage"):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(exist_ok=True)

        # Create subdirectories for different file types
        self.textbooks_path = self.storage_path / "textbooks"
        self.source_content_path = self.storage_path / "source_content"
        self.textbooks_path.mkdir(exist_ok=True)
        self.source_content_path.mkdir(exist_ok=True)

    def save_upload_file(self, upload_file: UploadFile, destination_dir: str = "source_content") -> str:
        """Save uploaded file to storage and return file path"""
        if destination_dir == "source_content":
            base_path = self.source_content_path
        else:
            base_path = self.textbooks_path

        # Generate unique filename
        file_extension = Path(upload_file.filename).suffix
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = base_path / unique_filename

        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)

        return str(file_path)

    def save_content_to_file(self, content: str, file_extension: str = ".txt", destination_dir: str = "textbooks") -> str:
        """Save content string to a file and return file path"""
        if destination_dir == "source_content":
            base_path = self.source_content_path
        else:
            base_path = self.textbooks_path

        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = base_path / unique_filename

        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)

        return str(file_path)

    def read_file(self, file_path: str) -> str:
        """Read content from file"""
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()

    def read_binary_file(self, file_path: str) -> bytes:
        """Read binary content from file"""
        with open(file_path, "rb") as f:
            return f.read()

    def delete_file(self, file_path: str) -> bool:
        """Delete file from storage"""
        try:
            Path(file_path).unlink(missing_ok=True)
            return True
        except Exception:
            return False

    def get_file_path(self, filename: str, destination_dir: str = "textbooks") -> str:
        """Get full path for a file"""
        if destination_dir == "source_content":
            base_path = self.source_content_path
        else:
            base_path = self.textbooks_path
        return str(base_path / filename)

    def file_exists(self, file_path: str) -> bool:
        """Check if file exists"""
        return Path(file_path).exists()


# Global file storage instance
file_storage = FileStorage()