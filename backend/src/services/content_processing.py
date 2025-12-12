from typing import Optional, List, Dict, Any
from ..models.source_content import SourceContent
from ..utils.file_storage import file_storage
from ..logging_config import log_exception, log_info
import PyPDF2
from docx import Document
from io import BytesIO
import re


class ContentProcessingService:
    """Service for processing and extracting content from various formats"""

    def __init__(self):
        pass

    def extract_text_from_file(self, file_path: str, content_type: str) -> str:
        """Extract text content from a file based on its type"""
        try:
            if content_type and 'pdf' in content_type.lower():
                return self._extract_text_from_pdf(file_path)
            elif content_type and ('doc' in content_type.lower() or 'document' in content_type.lower()):
                return self._extract_text_from_docx(file_path)
            elif content_type and 'text' in content_type.lower():
                return self._extract_text_from_txt(file_path)
            else:
                # Default to text extraction for unknown types
                return self._extract_text_from_txt(file_path)
        except Exception as e:
            log_exception(e, f"Extracting text from {file_path}")
            raise

    def _extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        try:
            text_content = ""
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    text_content += page.extract_text() + "\n"
            return text_content
        except Exception as e:
            log_exception(e, f"Extracting text from PDF {file_path}")
            raise

    def _extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        try:
            doc = Document(file_path)
            text_content = []
            for paragraph in doc.paragraphs:
                text_content.append(paragraph.text)
            return "\n".join(text_content)
        except Exception as e:
            log_exception(e, f"Extracting text from DOCX {file_path}")
            raise

    def _extract_text_from_txt(self, file_path: str) -> str:
        """Extract text from TXT file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read()
        except Exception as e:
            log_exception(e, f"Extracting text from TXT {file_path}")
            raise

    def process_source_content(self, source_content: SourceContent) -> Dict[str, Any]:
        """Process source content and return structured information"""
        try:
            # Extract text content from the file
            if source_content.content_url:
                text_content = self.extract_text_from_file(source_content.content_url, source_content.content_type)
            else:
                text_content = source_content.content_text or ""

            # Analyze the content structure
            processed_content = {
                "raw_text": text_content,
                "word_count": len(text_content.split()),
                "paragraphs": self._split_into_paragraphs(text_content),
                "topics": self._extract_topics(text_content),
                "potential_chapters": self._identify_chapters(text_content),
                "copyright_flags": self._check_copyright(text_content)
            }

            log_info(f"Processed source content {source_content.id}", {
                "word_count": processed_content["word_count"],
                "paragraph_count": len(processed_content["paragraphs"])
            })

            return processed_content
        except Exception as e:
            log_exception(e, f"Processing source content {source_content.id}")
            raise

    def _split_into_paragraphs(self, text: str) -> List[str]:
        """Split text into paragraphs"""
        # Split by double newlines or other paragraph markers
        paragraphs = re.split(r'\n\s*\n', text)
        # Filter out empty paragraphs and strip whitespace
        return [p.strip() for p in paragraphs if p.strip()]

    def _extract_topics(self, text: str) -> List[str]:
        """Extract potential topics from text"""
        # This is a simple implementation - in reality, you'd use NLP techniques
        # Look for capitalized words/phrases that might be topics
        sentences = re.split(r'[.!?]+', text)
        topics = set()

        for sentence in sentences:
            # Look for capitalized words that might be topics
            potential_topics = re.findall(r'\b[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]*)*\b', sentence)
            topics.update(potential_topics)

        # Limit to top 10 topics and filter by relevance
        return list(topics)[:10]

    def _identify_chapters(self, text: str) -> List[Dict[str, Any]]:
        """Identify potential chapter/section headings in the text"""
        lines = text.split('\n')
        chapters = []

        for i, line in enumerate(lines):
            # Look for potential headings (lines with capitalization/punctuation patterns)
            if self._is_heading(line):
                chapter_info = {
                    "title": line.strip(),
                    "position": i,
                    "content": self._get_chapter_content(lines, i)
                }
                chapters.append(chapter_info)

        return chapters

    def _is_heading(self, line: str) -> bool:
        """Check if a line looks like a heading"""
        line = line.strip()
        if not line:
            return False

        # Check for common heading patterns
        heading_patterns = [
            r'^\d+\.\s+.+',  # Numbered headings like "1. Introduction"
            r'^\d+\.\d+\s+.+',  # Sub-numbered headings like "1.1 Background"
            r'^[IVX]+\.\s+.+',  # Roman numeral headings
            r'^[A-Z\s]+\s*$',  # All caps headings
            r'^[A-Z][a-z\s]+\s*$',  # Title case headings
            r'^#{1,6}\s+.+',  # Markdown headings
        ]

        for pattern in heading_patterns:
            if re.match(pattern, line):
                return True

        # Check if it's a relatively short line that looks like a title
        if len(line) < 100 and line[0].isupper():
            words = line.split()
            # If most words are capitalized, it might be a heading
            capitalized_words = sum(1 for word in words if word[0].isupper())
            if len(words) > 0 and capitalized_words / len(words) > 0.6:
                return True

        return False

    def _get_chapter_content(self, lines: List[str], start_pos: int) -> str:
        """Get content associated with a chapter"""
        content_lines = []
        current_pos = start_pos + 1

        # Get content until the next heading or end of text
        while current_pos < len(lines):
            line = lines[current_pos].strip()
            if self._is_heading(line):
                break
            if line:  # Only add non-empty lines
                content_lines.append(line)
            current_pos += 1

        return "\n".join(content_lines)

    def _check_copyright(self, text: str) -> List[str]:
        """Check for potential copyright issues in text"""
        # This is a basic implementation - in reality, you'd use more sophisticated methods
        copyright_flags = []

        # Look for common copyright-related phrases
        copyright_indicators = [
            r'copyright',
            r'©',
            r'all rights reserved',
            r'protected by copyright',
            r'trademark',
            r'patent'
        ]

        text_lower = text.lower()
        for indicator in copyright_indicators:
            if re.search(indicator, text_lower):
                copyright_flags.append(indicator)

        return copyright_flags

    def structure_content_for_generation(self, processed_content: Dict[str, Any],
                                       target_audience: str = "university",
                                       difficulty_level: int = 3) -> List[Dict[str, Any]]:
        """Structure content for textbook generation based on parameters"""
        try:
            paragraphs = processed_content["paragraphs"]
            topics = processed_content["topics"]

            # Structure content into textbook format
            structured_content = []

            # Create introduction
            intro_block = {
                "content_type": "section",
                "title": "Introduction",
                "content": f"This textbook covers the topics of {', '.join(topics[:5])}.",
                "metadata": {"difficulty": difficulty_level}
            }
            structured_content.append(intro_block)

            # Create content blocks from paragraphs
            for i, para in enumerate(paragraphs[:20]):  # Limit to first 20 paragraphs for demo
                if len(para.strip()) > 10:  # Skip very short paragraphs
                    block = {
                        "content_type": "paragraph",
                        "title": f"Section {i+1}" if i < len(topics) else f"Content Block {i+1}",
                        "content": para,
                        "metadata": {"difficulty": difficulty_level}
                    }
                    structured_content.append(block)

            # Create conclusion
            conclusion_block = {
                "content_type": "section",
                "title": "Conclusion",
                "content": f"This textbook covered the topics of {', '.join(topics[:5])} at a {target_audience} level.",
                "metadata": {"difficulty": difficulty_level}
            }
            structured_content.append(conclusion_block)

            log_info(f"Structured content with {len(structured_content)} blocks", {
                "target_audience": target_audience,
                "difficulty_level": difficulty_level
            })

            return structured_content
        except Exception as e:
            log_exception(e, "Structuring content for generation")
            raise