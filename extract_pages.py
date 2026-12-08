import os
import time
import pymupdf
from PIL import Image
import io

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, "source")
DIST_DIR = os.path.join(BASE_DIR, "dist")

BOOKS = {
    "vi": os.path.join(SRC_DIR, "rochure final indesign bản tiếng việt 07.12.2026 .pdf"),
    "en": os.path.join(SRC_DIR, "Brochure final indesign bản tiếng anh 27.12.2026.pdf"),
}

HIGH_SIZE = 1800   # 1800x1800 px (~218 DPI) - crisp maps & typography
THUMB_SIZE = 320   # 320x320 px thumbnails for fast TOC grid

def render_pdf(lang: str, pdf_path: str):
    t0 = time.time()
    out_pages = os.path.join(DIST_DIR, "pages", lang)
    out_thumbs = os.path.join(DIST_DIR, "thumbs", lang)
    os.makedirs(out_pages, exist_ok=True)
    os.makedirs(out_thumbs, exist_ok=True)

    doc = pymupdf.open(pdf_path)
    total_high_bytes = 0
    total_thumb_bytes = 0

    for idx, page in enumerate(doc):
        page_num = idx + 1
        scale = HIGH_SIZE / page.rect.width
        mat = pymupdf.Matrix(scale, scale)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)

        # Save high-res WebP
        high_path = os.path.join(out_pages, f"p{page_num:02d}.webp")
        img.save(high_path, format="WEBP", quality=84, method=4)
        total_high_bytes += os.path.getsize(high_path)

        # Save thumbnail WebP
        thumb = img.resize((THUMB_SIZE, THUMB_SIZE), Image.Resampling.LANCZOS)
        thumb_path = os.path.join(out_thumbs, f"p{page_num:02d}.webp")
        thumb.save(thumb_path, format="WEBP", quality=78, method=4)
        total_thumb_bytes += os.path.getsize(thumb_path)

    dt = time.time() - t0
    print(
        f"[{lang.upper()}] Rendered {len(doc)} pages in {dt:.1f}s | "
        f"High-res: {total_high_bytes / (1024*1024):.2f} MB (avg {total_high_bytes / len(doc) / 1024:.0f} KB/page) | "
        f"Thumbs: {total_thumb_bytes / (1024*1024):.2f} MB"
    )

if __name__ == "__main__":
    for lang, path in BOOKS.items():
        render_pdf(lang, path)
