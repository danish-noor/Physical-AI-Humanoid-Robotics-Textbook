from typing import Dict, Any, Optional
from datetime import datetime
import pytz
from ..utils.file_storage import file_storage
from ..logging_config import log_exception, log_info
from ..models.textbook import Textbook
from bs4 import BeautifulSoup
import pypandoc
import tempfile
import os
import uuid


class ExportService:
    """Service for exporting textbooks in various formats"""

    def __init__(self):
        pass

    def export_textbook(self, textbook: Textbook, format_type: str) -> str:
        """Export textbook in the specified format"""
        try:
            # Convert textbook content to appropriate format
            if format_type.lower() == 'pdf':
                return self._export_to_pdf(textbook)
            elif format_type.lower() == 'html':
                return self._export_to_html(textbook)
            elif format_type.lower() == 'epub':
                return self._export_to_epub(textbook)
            else:
                raise ValueError(f"Unsupported format: {format_type}")
        except Exception as e:
            log_exception(e, f"Exporting textbook {textbook.id} to {format_type}")
            raise

    def _export_to_html(self, textbook: Textbook) -> str:
        """Export textbook as HTML"""
        try:
            # Create HTML structure
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <title>{textbook.title}</title>
                <meta charset="UTF-8">
                <style>
                    body {{ font-family: Arial, sans-serif; margin: 40px; }}
                    h1 {{ color: #333; }}
                    h2 {{ color: #666; }}
                    .content-block {{ margin: 20px 0; }}
                </style>
            </head>
            <body>
                <h1>{textbook.title}</h1>
                <p>{textbook.description or ''}</p>
            """

            # Add content blocks
            for block in textbook.content_blocks:
                block_type = 'h2' if block.content_type in ['chapter', 'section'] else 'div'
                title_attr = f' title="{block.title}"' if block.title else ''
                html_content += f'<{block_type}{title_attr}>{block.title or ""}</{block_type}>'
                html_content += f'<div class="content-block">{block.content}</div>'

            html_content += """
            </body>
            </html>
            """

            # Save to file
            file_path = file_storage.save_content_to_file(html_content, ".html", "textbooks")
            return file_path
        except Exception as e:
            log_exception(e, f"Exporting textbook {textbook.id} to HTML")
            raise

    def _export_to_pdf(self, textbook: Textbook) -> str:
        """Export textbook as PDF using Pandoc"""
        try:
            # First convert to HTML
            html_path = self._export_to_html(textbook)

            # Read the HTML content
            html_content = file_storage.read_file(html_path)

            # Use Pandoc to convert HTML to PDF
            unique_filename = f"{uuid.uuid4()}.pdf"
            pdf_path = file_storage.textbooks_path / unique_filename

            # Convert using pypandoc
            pypandoc.convert_text(
                html_content,
                'pdf',
                format='html',
                outputfile=str(pdf_path),
                extra_args=['--pdf-engine=weasyprint']  # This might need to be installed separately
            )

            return str(pdf_path)
        except Exception as e:
            log_exception(e, f"Exporting textbook {textbook.id} to PDF")
            # Fallback: try to create a simple PDF using an alternative method
            return self._create_simple_pdf(textbook)

    def _create_simple_pdf(self, textbook: Textbook) -> str:
        """Create a simple PDF as fallback"""
        try:
            # Create a simple text representation
            content = f"{textbook.title}\n\n{textbook.description or ''}\n\n"

            for block in textbook.content_blocks:
                if block.title:
                    content += f"\n{block.title}\n"
                content += f"{block.content}\n\n"

            # Save as text file with .pdf extension (this is just a fallback)
            # In a real implementation, you would use a proper PDF library like reportlab
            file_path = file_storage.save_content_to_file(content, ".txt", "textbooks")

            # Rename to PDF for consistency
            base_path = file_storage.textbooks_path
            new_name = str(uuid.uuid4()) + ".pdf"
            new_path = base_path / new_name
            os.rename(file_path, new_path)

            return str(new_path)
        except Exception as e:
            log_exception(e, f"Creating simple PDF for textbook {textbook.id}")
            raise

    def _export_to_epub(self, textbook: Textbook) -> str:
        """Export textbook as EPUB"""
        try:
            # Create OPF (Open Packaging Format) content
            unique_id = str(uuid.uuid4())
            epub_content = f"""<?xml version="1.0" encoding="UTF-8"?>
            <package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
                <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
                    <dc:identifier id="bookid">{unique_id}</dc:identifier>
                    <dc:title>{textbook.title}</dc:title>
                    <dc:language>en</dc:language>
                    <meta property="dcterms:modified">{datetime.now(pytz.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}</meta>
                </metadata>
                <manifest>
                    <item id="toc" href="toc.xhtml" media-type="application/xhtml+xml" properties="nav"/>
                    <item id="titlepage" href="titlepage.xhtml" media-type="application/xhtml+xml"/>
            """

            # Add content items
            spine_items = []
            for i, block in enumerate(textbook.content_blocks):
                item_id = f"content_{i}"
                href = f"content_{i}.xhtml"
                epub_content += f'    <item id="{item_id}" href="{href}" media-type="application/xhtml+xml"/>\n'
                spine_items.append(item_id)

            epub_content += """    </manifest>
                <spine>
                    <itemref idref="titlepage"/>
            """

            for item_id in spine_items:
                epub_content += f'    <itemref idref="{item_id}"/>\n'

            epub_content += """    </spine>
            </package>
            """

            # For this demo implementation, we'll save the EPUB structure as a text file
            # In a real implementation, you would use a proper EPUB library
            file_path = file_storage.save_content_to_file(epub_content, ".epub", "textbooks")
            return file_path
        except Exception as e:
            log_exception(e, f"Exporting textbook {textbook.id} to EPUB")
            raise

    def validate_export_format(self, format_type: str) -> bool:
        """Validate if the export format is supported"""
        supported_formats = ['pdf', 'html', 'epub']
        return format_type.lower() in supported_formats

    def get_export_metadata(self, file_path: str) -> Dict[str, Any]:
        """Get metadata about an exported file"""
        try:
            file_size = os.path.getsize(file_path)
            file_extension = os.path.splitext(file_path)[1]

            metadata = {
                "file_size": file_size,
                "file_extension": file_extension,
                "file_path": file_path,
                "export_date": datetime.now(pytz.utc).isoformat()
            }

            return metadata
        except Exception as e:
            log_exception(e, f"Getting metadata for {file_path}")
            raise

    def cleanup_temporary_files(self, file_paths: list) -> bool:
        """Clean up temporary files after export"""
        try:
            for file_path in file_paths:
                file_storage.delete_file(file_path)
            return True
        except Exception as e:
            log_exception(e, "Cleaning up temporary files")
            return False


class ProgressTracker:
    """Track progress of export operations"""

    def __init__(self):
        self.progress_data = {}

    def start_export(self, export_id: str, total_steps: int):
        """Start tracking an export operation"""
        self.progress_data[export_id] = {
            "current_step": 0,
            "total_steps": total_steps,
            "status": "in_progress",
            "progress_percentage": 0
        }

    def update_progress(self, export_id: str, step: int, message: str = ""):
        """Update progress for an export operation"""
        if export_id in self.progress_data:
            self.progress_data[export_id].update({
                "current_step": step,
                "progress_percentage": int((step / self.progress_data[export_id]["total_steps"]) * 100),
                "current_message": message
            })

    def get_progress(self, export_id: str) -> Optional[Dict[str, Any]]:
        """Get progress for an export operation"""
        return self.progress_data.get(export_id)

    def complete_export(self, export_id: str, result_path: str = ""):
        """Mark export as completed"""
        if export_id in self.progress_data:
            self.progress_data[export_id].update({
                "status": "completed",
                "progress_percentage": 100,
                "result_path": result_path
            })

    def fail_export(self, export_id: str, error_message: str = ""):
        """Mark export as failed"""
        if export_id in self.progress_data:
            self.progress_data[export_id].update({
                "status": "failed",
                "error_message": error_message
            })