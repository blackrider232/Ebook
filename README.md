# Ebook Lật Trang 3D Song Ngữ — Brochure Hà Nội 2026

Ấn phẩm điện tử lật trang 3D song ngữ (Tiếng Việt & Tiếng Anh) chuyển đổi từ bộ Brochure InDesign **Hà Nội — Kết nối, Đầu tư và Phát triển (2026)**.

## Đường dẫn truy cập trực tuyến (GitHub Pages)

- **Link đọc Ebook Song ngữ (Mặc định Tiếng Việt):** https://blackrider232.github.io/Ebook/
- **Link mở sẵn bản Tiếng Anh:** https://blackrider232.github.io/Ebook/?lang=en
- **Thư mục PDF gốc trên Google Drive:** [Mở thư mục Google Drive](https://drive.google.com/drive/folders/1D0qrMEKvT9ztEfjKLH6iCiec6-1habux?usp=sharing)
  - [Tải trực tiếp PDF Tiếng Việt (10.12.2026)](https://drive.google.com/uc?export=download&id=1bjAf3Q-UYEJWpiMP5EUc9kidKVczs0Zj)
  - [Tải trực tiếp PDF Tiếng Anh (10.12.2026)](https://drive.google.com/uc?export=download&id=1vQuVIYQgxHIDnPOAPbHN5J9wKsshDa1H)

## Cấu trúc thư mục

- `dist/`: Bộ Web App tĩnh chất lượng cao (`1800x1800 px` WebP, tải từng trang ~290 KB/trang), tự động triển khai lên GitHub Pages qua `.github/workflows/pages.yml`.
- `standalone/`: Bộ file `.html` độc lập (gói toàn bộ ảnh, CSS, JS vào 1 file duy nhất, bấm đúp mở chạy offline không cần mạng):
  - `Ebook-Brochure-HaNoi-2026-SongNgu-VI-EN.html` (Song ngữ Việt – Anh)
  - `Ebook-Brochure-HaNoi-2026-TiengViet.html` (Riêng Tiếng Việt)
  - `Ebook-Brochure-HaNoi-2026-English.html` (Riêng Tiếng Anh)
- `extract_pages.py`: Script trích xuất và tối ưu trang PDF từ `source/` sang WebP (`dist/pages` & `dist/thumbs`).
- `build_standalone.py`: Script đóng gói các file `.html` độc lập vào `standalone/`.
- `requirements.txt`: Danh sách thư viện Python dùng cho bước trích xuất/đóng gói lại khi cập nhật PDF mới.

## Cách cập nhật lại khi có bản PDF InDesign mới

```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python extract_pages.py
.\.venv\Scripts\python build_standalone.py
```
