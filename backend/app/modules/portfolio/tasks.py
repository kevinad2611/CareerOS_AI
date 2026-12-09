from app.core.celery_app import celery_app
from app.core.storage import R2StorageClient
from app.modules.portfolio.pdf_qr import generate_portfolio_pdf, generate_qr_code_png
from app.modules.portfolio.schemas import PortfolioContentLLMOutput


@celery_app.task(name="portfolio.regenerate_assets", max_retries=3)
def regenerate_portfolio_assets_task(
    *,
    user_id: str,
    portfolio_id: str,
    full_name: str,
    template: str,
    portfolio_url: str,
    content_dict: dict[str, object],
) -> dict[str, str]:
    """Celery background task to regenerate PDF & QR assets and upload to Cloudflare R2."""
    content = PortfolioContentLLMOutput.model_validate(content_dict)
    pdf_bytes = generate_portfolio_pdf(
        full_name=full_name,
        template=template,
        content=content,
        portfolio_url=portfolio_url,
        experiences=[],
        certifications=[],
    )
    qr_bytes = generate_qr_code_png(portfolio_url)

    storage = R2StorageClient()
    pdf_url = storage.upload_bytes(
        object_key=f"portfolios/{user_id}/{portfolio_id}/portfolio.pdf",
        data=pdf_bytes,
        content_type="application/pdf",
    )
    qr_url = storage.upload_bytes(
        object_key=f"portfolios/{user_id}/{portfolio_id}/qr.png",
        data=qr_bytes,
        content_type="image/png",
    )
    return {"pdf_url": pdf_url, "qr_url": qr_url}
