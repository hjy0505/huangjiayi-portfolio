from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
PDF_PATH = ROOT / "public" / "assets" / "documents" / "portfolio.pdf"
PROJECTS_DIR = ROOT / "public" / "assets" / "projects"

PAGE_MAP = {
    "fanzai-coffee": [6, 7, 8, 9, 10, 11, 12],
    "quansheng-baiyu": [13, 14, 15, 16, 17, 18, 19],
    "wahaha-h5": [21, 22, 23, 24, 25, 26],
    "ai-visual-practice": [28, 29, 30, 31, 32, 33, 34, 35],
    "qingyun": [37, 38, 39, 40],
    "molly-ip-visual": [41, 42, 43, 44, 45, 46],
    "poster-series": [49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
    "drawing-coursework": [62, 63, 64],
}


def fit_to_long_edge(image: Image.Image, long_edge: int = 1800) -> Image.Image:
    width, height = image.size
    scale = long_edge / max(width, height)
    if scale >= 1:
        return image

    resized_size = (round(width * scale), round(height * scale))
    return image.resize(resized_size, Image.Resampling.LANCZOS)


def render_page(pdf: pdfium.PdfDocument, one_based_page: int) -> Image.Image:
    page = pdf[one_based_page - 1]
    bitmap = page.render(scale=2.2)
    image = bitmap.to_pil().convert("RGB")
    return fit_to_long_edge(image)


def main() -> None:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Missing PDF: {PDF_PATH}")

    pdf = pdfium.PdfDocument(str(PDF_PATH))
    for project_id, pages in PAGE_MAP.items():
        output_dir = PROJECTS_DIR / project_id
        output_dir.mkdir(parents=True, exist_ok=True)

        for image_index, page_number in enumerate(pages, start=1):
            image = render_page(pdf, page_number)
            output_path = output_dir / f"case-{image_index:02}.jpg"
            image.save(output_path, format="JPEG", quality=82, optimize=True, progressive=True)
            print(f"{project_id}: page {page_number} -> {output_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
