import io
import zipfile
from dataclasses import dataclass

from docx import Document
from fastapi import status
from pypdf import PdfReader

from app.core.exceptions import AppException

MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
MIN_EXTRACTED_TEXT_CHARS = 30

PDF_MIME = "application/pdf"
DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


@dataclass(frozen=True)
class ParsedResumeResult:
    detected_mime: str
    extension: str
    extracted_text: str
    sections: dict[str, str]


def _extract_pdf_text(data: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(data))
        pages = [(page.extract_text() or "").strip() for page in reader.pages]
        return "\n\n".join(text for text in pages if text)
    except Exception as exc:
        raise AppException(
            code="PDF_PARSE_FAILED",
            message="Could not parse the uploaded PDF file.",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        ) from exc


def _extract_docx_text(data: bytes) -> str:
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            if "word/document.xml" not in archive.namelist():
                raise AppException(
                    code="INVALID_FILE_TYPE",
                    message="Uploaded file is not a valid DOCX document.",
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                )
        doc = Document(io.BytesIO(data))
        parts: list[str] = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_cells:
                    parts.append(" | ".join(row_cells))
        return "\n".join(parts)
    except AppException:
        raise
    except Exception as exc:
        raise AppException(
            code="DOCX_PARSE_FAILED",
            message="Could not parse the uploaded DOCX file.",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        ) from exc


def _extract_basic_sections(text: str) -> dict[str, str]:
    lowered = text.lower()
    detected: dict[str, str] = {}
    section_markers = {
        "experience": ("experience", "work history", "kinh nghiệm"),
        "education": ("education", "học vấn"),
        "skills": ("skills", "kỹ năng", "technical skills"),
        "certifications": ("certifications", "chứng chỉ", "certificates"),
    }
    for key, markers in section_markers.items():
        detected[key] = "present" if any(m in lowered for m in markers) else "missing"
    return detected


def validate_and_parse_resume(file_name: str, data: bytes) -> ParsedResumeResult:
    if not data:
        raise AppException(
            code="EMPTY_FILE",
            message="Uploaded file is empty.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    if len(data) > MAX_RESUME_SIZE_BYTES:
        raise AppException(
            code="FILE_TOO_LARGE",
            message="Resume file exceeds the maximum allowed size of 10 MB.",
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
        )

    lower_name = file_name.lower()
    if data.startswith(b"%PDF-") and lower_name.endswith(".pdf"):
        detected_mime = PDF_MIME
        extension = "pdf"
        extracted_text = _extract_pdf_text(data)
    elif data.startswith(b"PK\x03\x04") and lower_name.endswith(".docx"):
        detected_mime = DOCX_MIME
        extension = "docx"
        extracted_text = _extract_docx_text(data)
    else:
        raise AppException(
            code="INVALID_FILE_TYPE",
            message="Only valid PDF (.pdf) and Word (.docx) resumes are supported.",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    cleaned_text = extracted_text.strip()
    if len(cleaned_text) < MIN_EXTRACTED_TEXT_CHARS:
        raise AppException(
            code="SCANNED_PDF_UNSUPPORTED",
            message=(
                "No readable text layer found in this file. "
                "Please upload a text-based PDF or DOCX resume."
            ),
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    return ParsedResumeResult(
        detected_mime=detected_mime,
        extension=extension,
        extracted_text=cleaned_text,
        sections=_extract_basic_sections(cleaned_text),
    )
