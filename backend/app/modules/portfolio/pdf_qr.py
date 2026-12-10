import io
import unicodedata
from pathlib import Path

import qrcode
from fpdf import FPDF

from app.core.i18n import OutputLanguage
from app.modules.portfolio.schemas import PortfolioContentLLMOutput
from app.modules.profile.schemas import CertificationItem, ExperienceItem

_PDF_LABELS: dict[OutputLanguage, dict[str, str]] = {
    OutputLanguage.VI: {
        "portfolio": "Portfolio",
        "template": "Mẫu",
        "about": "Giới thiệu",
        "core_skills": "Kỹ năng cốt lõi",
        "projects": "Dự án & Thành tựu nổi bật",
        "impact": "Tác động",
        "experience": "Kinh nghiệm làm việc",
        "present": "Hiện tại",
        "certifications": "Chứng chỉ chuyên môn",
    },
    OutputLanguage.EN: {
        "portfolio": "Portfolio",
        "template": "Template",
        "about": "About",
        "core_skills": "Core Skills",
        "projects": "Featured Projects & Achievements",
        "impact": "Impact",
        "experience": "Work Experience",
        "present": "Present",
        "certifications": "Certifications",
    },
}

_UNICODE_FONT_CANDIDATES = (
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"),
    Path("C:/Windows/Fonts/arial.ttf"),
    Path("C:/Windows/Fonts/segoeui.ttf"),
)


def _find_unicode_font() -> Path | None:
    for candidate in _UNICODE_FONT_CANDIDATES:
        if candidate.exists():
            return candidate
    return None


def _safe_ascii(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    return normalized.encode("ascii", "ignore").decode("ascii")


def generate_qr_code_png(target_url: str) -> bytes:
    """Generate a high-contrast QR code PNG pointing to the public portfolio URL."""
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(target_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0F172A", back_color="#FFFFFF")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def generate_portfolio_pdf(
    *,
    full_name: str,
    template: str,
    content: PortfolioContentLLMOutput,
    portfolio_url: str,
    experiences: list[ExperienceItem],
    certifications: list[CertificationItem],
    language: OutputLanguage = OutputLanguage.VI,
) -> bytes:
    """Render an A4 PDF Portfolio document with Unicode support and VI/EN section headers."""
    labels = _PDF_LABELS[language]
    pdf = FPDF(orientation="P", unit="mm", format="A4")
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    unicode_font = _find_unicode_font()
    use_unicode = unicode_font is not None
    if unicode_font is not None:
        pdf.add_font("CareerSans", "", str(unicode_font))
        font_family = "CareerSans"
    else:
        font_family = "Helvetica"

    def clean(value: str) -> str:
        return value if use_unicode else _safe_ascii(value)

    pdf.set_font(font_family, size=20)
    pdf.cell(pdf.epw, 10, clean(full_name), new_x="LMARGIN", new_y="NEXT")

    pdf.set_font(font_family, size=12)
    pdf.set_text_color(37, 99, 235)
    pdf.multi_cell(pdf.epw, 7, clean(content.hero_title), new_x="LMARGIN", new_y="NEXT")

    pdf.set_font(font_family, size=9)
    pdf.set_text_color(71, 85, 105)
    pdf.multi_cell(
        pdf.epw,
        6,
        clean(f"{labels['portfolio']}: {portfolio_url} | {labels['template']}: {template}"),
        new_x="LMARGIN",
        new_y="NEXT",
    )
    pdf.ln(3)

    pdf.set_text_color(15, 23, 42)
    pdf.set_font(font_family, size=12)
    pdf.cell(pdf.epw, 8, clean(labels["about"]), new_x="LMARGIN", new_y="NEXT")
    pdf.set_font(font_family, size=10)
    pdf.multi_cell(pdf.epw, 6, clean(content.about), new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)

    pdf.set_font(font_family, size=12)
    pdf.cell(pdf.epw, 8, clean(labels["core_skills"]), new_x="LMARGIN", new_y="NEXT")
    pdf.set_font(font_family, size=10)
    pdf.multi_cell(pdf.epw, 6, clean(", ".join(content.core_skills)), new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)

    pdf.set_font(font_family, size=12)
    pdf.cell(pdf.epw, 8, clean(labels["projects"]), new_x="LMARGIN", new_y="NEXT")
    pdf.set_font(font_family, size=10)
    for proj in content.projects:
        pdf.multi_cell(
            pdf.epw,
            6,
            clean(
                f"- {proj.name} ({proj.role}): {proj.summary} "
                f"{labels['impact']}: {proj.impact}"
            ),
            new_x="LMARGIN",
            new_y="NEXT",
        )
    pdf.ln(2)

    if experiences:
        pdf.set_font(font_family, size=12)
        pdf.cell(pdf.epw, 8, clean(labels["experience"]), new_x="LMARGIN", new_y="NEXT")
        pdf.set_font(font_family, size=10)
        for exp in experiences[:6]:
            end_lbl = labels["present"] if exp.is_current else (exp.end_date or "")
            period = f"{exp.start_date} - {end_lbl}"
            pdf.multi_cell(
                pdf.epw,
                6,
                clean(f"- {exp.position} @ {exp.company} ({period})"),
                new_x="LMARGIN",
                new_y="NEXT",
            )
        pdf.ln(2)

    if certifications:
        pdf.set_font(font_family, size=12)
        pdf.cell(pdf.epw, 8, clean(labels["certifications"]), new_x="LMARGIN", new_y="NEXT")
        pdf.set_font(font_family, size=10)
        for cert in certifications[:6]:
            pdf.multi_cell(
                pdf.epw,
                6,
                clean(f"- {cert.name} — {cert.issuer}"),
                new_x="LMARGIN",
                new_y="NEXT",
            )

    raw = pdf.output()
    return bytes(raw)
