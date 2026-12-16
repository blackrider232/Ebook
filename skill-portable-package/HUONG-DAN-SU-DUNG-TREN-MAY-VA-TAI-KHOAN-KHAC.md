# Bộ Đóng Gói Skill Di Động: `ebook-flipbook-builder`

Gói dữ liệu này chứa trọn bộ **Skill Antigravity (`SKILL.md` + Engine Lật trang 3D Origami + Giao diện Flagship Mobile + Trình đóng gói HTML Ultra-HD & Windows Portable `.exe` + GitHub Pages Workflow)** để sử dụng trên **bất kỳ máy tính nào** và **bất kỳ tài khoản Antigravity nào khác**.

---

## 3 Cách Đưa Vào Máy Khác / Tài Khoản Antigravity Khác

### Cách 1: Cài vĩnh viễn vào máy mới (Khuyên dùng — 1 cú nhấp chuột)
- Giải nén file `ebook-flipbook-builder-portable.zip` trên máy mới.
- **Trên Windows:** Bấm đúp chạy `Install-Skill-Windows.bat` *(tự động chép Skill vào `C:\Users\<Tên_User>\.gemini\config\skills\ebook-flipbook-builder\`)*.
- **Trên Linux (Fedora) / macOS:** Chạy `bash install-skill-mac-linux.sh` *(chép vào `~/.gemini/config/skills/ebook-flipbook-builder/`)*.
- Mở phiên chat mới trên Antigravity (bất kể đăng nhập tài khoản nào), Skill `ebook-flipbook-builder` sẽ tự động có sẵn trong danh sách kỹ năng của Agent.

### Cách 2: Gắn theo thư mục dự án (Không cần cài vào hệ thống)
- Chép thư mục `ebook-flipbook-builder` đặt vào đường dẫn `<Thư_mục_dự_án>\.agents\skills\ebook-flipbook-builder\`.
- Theo cơ chế tự động nhận diện của Antigravity, bất kỳ tài khoản nào mở Workspace dự án đó lên đều tự động nạp Skill này.

### Cách 3: Đính kèm trực tiếp vào khung chat (Khi dùng tạm trên máy lạ)
- Không cần cài đặt: trong khung chat Antigravity, gõ `@` trỏ thẳng tới file `ebook-flipbook-builder/SKILL.md` trong thư mục vừa giải nén kèm yêu cầu tạo Ebook. Agent sẽ đọc `SKILL.md` và gọi trực tiếp các file trong `resources/` và `scripts/` nằm cạnh nó.

---

## Câu Lệnh Mẫu Khi Sang Máy / Tài Khoản Khác

Sau khi cài Skill, chỉ cần nhắn cho Antigravity một câu ngắn gọn:

```text
Dùng skill ebook-flipbook-builder tạo ebook lật trang 3D từ 2 file PDF tại <đường dẫn file hoặc link thư mục Google Drive>, xuất đủ bộ HTML đọc offline, bản HTML Ultra-HD, file .exe chạy USB và đẩy lên GitHub tại https://github.com/<tài_khoản>/<tên_repo>
```
