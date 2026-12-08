import base64
import io
import json
import os
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(BASE_DIR, "dist")
OUT_DIR = os.path.join(BASE_DIR, "standalone")
os.makedirs(OUT_DIR, exist_ok=True)

STANDALONE_SIZE = 1350
WEBP_QUALITY = 78

def encode_lang_pages(lang: str) -> dict:
    try:
        from PIL import Image
    except ImportError:
        # Reuse existing embedded data from standalone SongNgu HTML if PIL is not active
        existing_bundle = os.path.join(OUT_DIR, "Ebook-Brochure-HaNoi-2026-SongNgu-VI-EN.html")
        if os.path.exists(existing_bundle):
            with open(existing_bundle, "r", encoding="utf-8") as f:
                content = f.read()
            m = re.search(r"window\.INLINE_BOOK_DATA\s*=\s*(\{.*?\});\s*</script>", content, re.S)
            if m:
                parsed = json.loads(m.group(1))
                if lang in parsed:
                    return {int(k): v for k, v in parsed[lang].items()}
        raise RuntimeError("Pillow is required when building standalone files from scratch.")

    pages_dir = os.path.join(DIST_DIR, "pages", lang)
    data = {}
    for p in range(1, 49):
        src_path = os.path.join(pages_dir, f"p{p:02d}.webp")
        with Image.open(src_path) as im:
            resized = im.resize((STANDALONE_SIZE, STANDALONE_SIZE), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            resized.save(buf, format="WEBP", quality=WEBP_QUALITY, method=4)
            b64 = base64.b64encode(buf.getvalue()).decode("ascii")
            data[p] = f"data:image/webp;base64,{b64}"
    return data

def build_html(filename: str, inline_dict: dict, default_lang: str):
    with open(os.path.join(DIST_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(DIST_DIR, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(DIST_DIR, "flipbook.js"), "r", encoding="utf-8") as f:
        js = f.read()

    first_cover = inline_dict[default_lang][1]
    html = re.sub(r'<link rel="stylesheet" href="styles\.css[^"]*">', lambda _: f"<style>\n{css}\n</style>", html)
    html = re.sub(r'src="pages/vi/p01\.webp[^"]*"', lambda _: f'src="{first_cover}"', html)

    payload_script = (
        "<script>\n"
        f"window.INLINE_BOOK_DATA = {json.dumps(inline_dict, separators=(',', ':'))};\n"
        "</script>\n"
        f"<script>\n{js}\n</script>"
    )
    html = re.sub(r'<script src="flipbook\.js[^"]*"></script>', lambda _: payload_script, html)

    out_path = os.path.join(OUT_DIR, filename)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"Built {filename}: {size_mb:.2f} MB")

if __name__ == "__main__":
    vi_data = encode_lang_pages("vi")
    en_data = encode_lang_pages("en")
    build_html("Ebook-Brochure-HaNoi-2026-TiengViet.html", {"vi": vi_data}, "vi")
    build_html("Ebook-Brochure-HaNoi-2026-English.html", {"en": en_data}, "en")
    build_html("Ebook-Brochure-HaNoi-2026-SongNgu-VI-EN.html", {"vi": vi_data, "en": en_data}, "vi")
