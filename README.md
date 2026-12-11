# Ebook Lật Trang 3D Song Ngữ — Brochure Hà Nội 2026

Ấn phẩm điện tử lật trang 3D song ngữ (Tiếng Việt & Tiếng Anh) chuyển đổi từ bộ Brochure InDesign **Hà Nội — Kết nối, Đầu tư và Phát triển (2026)**.

## Đường dẫn truy cập trực tuyến (GitHub Pages)

- **Link đọc Ebook Song ngữ (Mặc định Tiếng Việt):** https://blackrider232.github.io/Ebook/
- **Link mở sẵn bản Tiếng Anh:** https://blackrider232.github.io/Ebook/?lang=en
- **Thư mục PDF gốc trên Google Drive:** [Mở thư mục Google Drive](https://drive.google.com/drive/folders/1ldMRZGy7Smk2SfrjBwcsUlAGP-VkilB6?usp=sharing)
  - [Tải trực tiếp PDF Tiếng Việt (11.12.2026)](https://drive.google.com/uc?export=download&id=1wWQ3yqvXCTw-Xqxq59C_9lHSDhe2cVSx)
  - [Tải trực tiếp PDF Tiếng Anh (11.12.2026)](https://drive.google.com/uc?export=download&id=1aa6dE5HONlgQ1bFAiOmZHCB_us4VS58c)

## Cấu trúc thư mục

- `dist/`: Bộ Web App tĩnh chất lượng cao (`1800x1800 px` WebP, tải từng trang ~290 KB/trang), tự động triển khai lên GitHub Pages qua `.github/workflows/pages.yml`.
- `standalone/`: Bộ file `.html` độc lập gọn nhẹ (`1350×1350 px`, gói toàn bộ ảnh, CSS, JS vào 1 file duy nhất để gửi Zalo/Email):
  - `Ebook-Brochure-HaNoi-2026-SongNgu-VI-EN.html` (Song ngữ Việt – Anh, ~20 MB)
  - `Ebook-Brochure-HaNoi-2026-TiengViet.html` (Riêng Tiếng Việt, ~10 MB)
  - `Ebook-Brochure-HaNoi-2026-English.html` (Riêng Tiếng Anh, ~10 MB)
- `usb-portable/`: Bộ đóng gói chuyên dụng chép USB đi công tác / trình chiếu hội trường lớn (100% offline, giữ nguyên độ phân giải gốc `1800×1800 px` Ultra-HD):
  - `Ebook-Brochure-HaNoi-2026-Portable.exe` (~29 MB — Ứng dụng Windows Portable 1 file duy nhất, mở thẳng cửa sổ ứng dụng tràn viền không thanh địa chỉ, chạy ngay không cần cài đặt hay quyền Admin)
  - `Ebook-Brochure-HaNoi-2026-SongNgu-UltraHD.html` (~37 MB — 1 file `.html` Ultra-HD `1800×1800 px` tương thích cả Windows, MacBook, Linux và không bị Windows SmartScreen chặn)
- `extract_pages.py`: Script trích xuất và tối ưu trang PDF từ `source/` sang WebP (`dist/pages` & `dist/thumbs`).
- `build_standalone.py`: Script đóng gói các file `.html` độc lập vào `standalone/`.
- `build_usb_portable.py`: Script đóng gói file `.html` Ultra-HD và biên dịch file `.exe` Portable vào `usb-portable/`.
- `requirements.txt`: Danh sách thư viện Python dùng cho bước trích xuất/đóng gói lại khi cập nhật PDF mới.

## Cách cập nhật lại khi có bản PDF InDesign mới

```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python extract_pages.py
.\.venv\Scripts\python build_standalone.py
.\.venv\Scripts\python build_usb_portable.py
```
