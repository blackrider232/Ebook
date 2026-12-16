---
name: ebook-flipbook-builder
description: >-
  Chuyển đổi 1 hoặc nhiều file PDF ấn phẩm / Brochure (từ máy cục bộ hoặc link thư mục Google Drive) thành trọn bộ Ebook lật trang 3D vật lý có âm thanh, phóng to bản đồ 400%, giao diện tối ưu flagship mobile (Samsung S25 Ultra, iPhone 14 Pro / Pro Max) và xuất đồng thời 4 đầu ra: (1) Bộ Web App tĩnh đẩy lên GitHub Pages / Cloudflare Pages, (2) File HTML gọn nhẹ gửi Zalo/Email, (3) File HTML Ultra-HD 1800px đọc offline chiếu màn LED lớn, và (4) File .exe Windows Portable đóng gói 1 file duy nhất chép USB đi công tác. Sử dụng skill này bất cứ khi nào người dùng yêu cầu tạo ebook lật trang, flipbook 3D từ PDF, cập nhật nội dung brochure PDF hoặc đóng gói ebook ra HTML offline / file .exe / GitHub Pages.
---

# Quy Trình Chuẩn Tạo & Đóng Gói Ebook Lật Trang 3D Đa Nền Tảng (`ebook-flipbook-builder`)

Skill này cung cấp toàn bộ engine vật lý lật trang 3D Origami (ma trận phản xạ bảo toàn hướng chữ `det = +1`), giao diện di động chuẩn flagship (`100dvh`, `safe-area-inset`, Bottom Sheet, chụm 2 ngón zoom `400%`, vuốt toàn trang) và dây chuyền tự động xuất **đủ 4 bộ sản phẩm** từ file PDF gốc.

## Cấu trúc tài nguyên đi kèm trong Skill

- [resources/index.template.html](./resources/index.template.html): Khung HTML5 chuẩn ngữ nghĩa, hỗ trợ `<dialog closedby="any">` + Safari fallback.
- [resources/styles.css](./resources/styles.css): Giao diện tối/sáng thích ứng mọi tỷ lệ trang (`--page-aspect`), tối ưu cho Samsung S25 Ultra (`412×891`), iPhone 14 Pro (`393×852`), iPhone 14 Pro Max (`430×932`) cả chiều dọc lẫn xoay ngang.
- [resources/flipbook.js](./resources/flipbook.js): Engine vật lý uốn giấy 3D trên `<canvas>` DPI `3x`, âm thanh lật giấy tổng hợp bằng Web Audio API (không cần file `.mp3` ngoài), chuyển đổi ngôn ngữ tức thì giữ nguyên trang đang đọc và chặn lỗi bấm tải PDF khi USB đang offline.
- [resources/pages.workflow.yml](./resources/pages.workflow.yml): GitHub Actions tự động xuất bản thư mục `./dist` lên GitHub Pages.
- [scripts/inspect_gdrive_folder.py](./scripts/inspect_gdrive_folder.py): Công cụ quét link thư mục Google Drive công khai, lấy đúng `fileId`, kiểm tra dung lượng `> 0 byte` & magic header `%PDF` và tải PDF về `source/`.
- [scripts/build_ebook_suite.py](./scripts/build_ebook_suite.py): Trình biên dịch tổng thể xuất đồng thời cả 4 bộ sản phẩm (`dist/`, `standalone/`, `usb-portable/*-UltraHD.html`, `usb-portable/*-Portable.exe` kèm tự kiểm thử `--self-test`).

---

## Quy Trình Thực Thi Từng Bước Dành Cho Agent

### Bước 1: Khởi tạo môi trường Python cục bộ & Thu thập / Kiểm định PDF gốc

1. **Quản lý thư viện Python (Tuyệt đối không cài global `pip install`):**
   - Tạo môi trường ảo tạm thời bên ngoài thư mục đồng bộ Google Drive (ví dụ trong thư mục scratch tạm trên ổ `C:`) và cài `pymupdf` + `Pillow`:
     ```powershell
     python -m venv "$env:TEMP\ebook_builder_venv"
     & "$env:TEMP\ebook_builder_venv\Scripts\pip.exe" install pymupdf Pillow
     ```
2. **Nếu nguồn PDF là link thư mục Google Drive:**
   - Chạy [inspect_gdrive_folder.py](./scripts/inspect_gdrive_folder.py) để lấy chính xác `fileId` từng file và tải vào `<project_dir>/source/`:
     ```powershell
     & "$env:TEMP\ebook_builder_venv\Scripts\python.exe" "<skill_dir>/scripts/inspect_gdrive_folder.py" "<DRIVE_FOLDER_URL>" --download-to "<project_dir>/source"
     ```
   - **Chốt chặn an toàn bắt buộc:** Nếu bất kỳ file PDF nào trả về `sizeBytes == 0` hoặc `validPdf == false` (do Google Drive for Desktop chưa đồng bộ xong hoặc lỗi xuất InDesign), **dừng ngay và báo người dùng kiểm tra lại file đó**, tuyệt đối không ghi đè link tải `0 KB` lên bản web trực tuyến.
3. **Nếu nguồn PDF là file cục bộ (`@[path/to/file.pdf]`):**
   - Copy các file PDF vào `<project_dir>/source/`.
4. **Quét cấu trúc trang & trích xuất Mục lục (`chapters`):**
   - Dùng `pymupdf` đọc tổng số trang, kích thước `rect.width x rect.height` (kiểm tra xem file xuất dạng trang đơn hay trang đôi InDesign spread để bật `"autoSplitSpreads": true` nếu các trang ruột rộng gấp đôi trang bìa) và đọc tiêu đề từng trang để lập danh sách `chapters` chính xác theo nội dung thực tế của ấn phẩm.

---

### Bước 2: Tạo file cấu hình `ebook.config.json` tại thư mục gốc dự án

Tạo file `<project_dir>/ebook.config.json` (hỗ trợ 1 ngôn ngữ hoặc đa ngôn ngữ như `vi` + `en`; nếu chỉ có 1 ngôn ngữ, nút chuyển ngôn ngữ sẽ tự động ẩn):

```json
{
  "slug": "Ebook-Brochure-2026",
  "defaultLang": "vi",
  "assetVersion": "20261216a",
  "autoSplitSpreads": false,
  "languages": {
    "vi": {
      "label": "Tiếng Việt",
      "pdfSource": "source/brochure-vi.pdf",
      "pdfDownloadUrl": "https://drive.google.com/uc?export=download&id=<VI_DRIVE_FILE_ID>",
      "pdfSizeLabel": "PDF Tiếng Việt (50.3 MB)",
      "htmlTitle": "Tên Ấn Phẩm | E-Brochure",
      "docTitle": "TÊN ẤN PHẨM HIỂN THỊ TRÊN HEADER",
      "docSubtitle": "Đơn vị phát hành"
    },
    "en": {
      "label": "English",
      "pdfSource": "source/brochure-en.pdf",
      "pdfDownloadUrl": "https://drive.google.com/uc?export=download&id=<EN_DRIVE_FILE_ID>",
      "pdfSizeLabel": "English PDF (49.9 MB)",
      "htmlTitle": "Publication Title | E-Brochure",
      "docTitle": "PUBLICATION HEADER TITLE",
      "docSubtitle": "Issuer Name"
    }
  },
  "chapters": [
    { "page": 1, "vi": "Bìa trước", "en": "Front Cover" },
    { "page": 4, "vi": "Tổng quan", "en": "Overview" }
  ]
}
```

- **Lưu ý mã chống cache (`assetVersion`):** Mỗi lần cập nhật lại PDF mới, bắt buộc đổi giá trị `assetVersion` (ví dụ `20261216b`) để điện thoại và máy tính tải ngay trang ảnh mới, không bị dính bộ nhớ đệm cũ.

---

### Bước 3: Chạy dây chuyền đóng gói tự động đủ 4 bộ sản phẩm

Thực thi [build_ebook_suite.py](./scripts/build_ebook_suite.py):

```powershell
& "$env:TEMP\ebook_builder_venv\Scripts\python.exe" "<skill_dir>/scripts/build_ebook_suite.py" --project-dir "<project_dir>"
```

Script này sẽ tự động sinh đủ toàn bộ các đầu ra sau và chạy kiểm thử tự động:
- `dist/`: Bộ Web App chất lượng cao (`1800px` WebP, ~280 KB/trang tải theo nhu cầu) + `.github/workflows/pages.yml` sẵn sàng đẩy lên GitHub Pages hoặc Cloudflare Pages.
- `standalone/`: Bộ file `.html` độc lập gọn nhẹ (`1350px` WebP nhúng Base64 — mỗi ngôn ngữ 1 file + 1 file gộp Song ngữ) để gửi qua Zalo / Email.
- `usb-portable/<slug>-UltraHD.html`: 1 file `.html` độc lập nhúng nguyên bản ảnh `1800px` không giảm chất lượng, chạy offline 100% trên Windows / macOS / Linux để chiếu màn LED hội trường lớn, không bao giờ bị Windows SmartScreen chặn.
- `usb-portable/<slug>-Portable.exe`: 1 file `.exe` Windows Portable duy nhất (biên dịch bằng `csc.exe` `.NET Framework 4.x` có sẵn trên mọi máy Windows 10/11, tự gắn biểu tượng `.ico` riêng, phục vụ ảnh trực tiếp từ RAM qua máy chủ `127.0.0.1` với cơ chế **Heartbeat + `pagehide` `/__closed` beacon** đảm bảo không bao giờ bị lỗi `ERR_CONNECTION_REFUSED` khi Microsoft Edge chuyển tiến trình trên Windows 11, tự động chạy `--self-test` xác nhận `SELF_TEST_OK` ngay sau khi biên dịch).

---

### Bước 4: Đẩy mã nguồn lên GitHub & Kích hoạt link đọc trực tuyến GitHub Pages

Khi người dùng yêu cầu đưa lên kho GitHub `<owner>/<repo>`:

1. Khởi tạo Git (file `.gitignore` đã tự động loại trừ `source/*.pdf` và `usb-portable/` để tránh vượt giới hạn 50–100 MB của GitHub), commit và push nhánh `main`:
   ```powershell
   Set-Location "<project_dir>"
   git init -b main
   git remote remove origin 2>$null
   git remote add origin "https://github.com/<owner>/<repo>.git"
   git add .
   git commit -m "feat: deploy 3D bilingual flipbook ebook"
   git push -u origin main
   ```
2. Bật chế độ xuất bản GitHub Pages qua GitHub Actions (`build_type=workflow`) và kích hoạt lượt chạy đầu tiên:
   ```powershell
   gh api "repos/<owner>/<repo>/pages" -X POST -f build_type=workflow
   gh workflow run pages.yml --repo "<owner>/<repo>"
   ```
3. Theo dõi tiến trình xuất bản tới khi hoàn tất và kiểm tra xác thực `HTTP 200` + khớp mã `SHA256` ảnh trực tuyến tại `https://<owner>.github.io/<repo>/` (và `?lang=en` cho bản Tiếng Anh).
