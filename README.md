# hddt-hoa-don

Skill hướng dẫn trợ lý AI làm việc với hoá đơn điện tử qua API hddt.dev.

Repo này là một Agent Skill. Khi cài, đặt nội dung vào thư mục tên `hddt-hoa-don`, trùng với `name` trong `SKILL.md`.

## Cài đặt

- Claude: nén thư mục `hddt-hoa-don` (có `SKILL.md` bên trong) thành ZIP, tải lên phần Skills rồi bật skill. Không giải nén trước khi tải lên Claude.
- Claude Code: chép toàn bộ nội dung repo vào `~/.claude/skills/hddt-hoa-don` hoặc `.claude/skills/hddt-hoa-don`.
- Cursor: chép toàn bộ nội dung repo vào `.cursor/skills/hddt-hoa-don`.
- Nền tảng khác: đặt thư mục có `SKILL.md` vào nơi công cụ đọc Agent Skills.

## Thông tin cần có

- `HDDT_API_KEY`
- `HDDT_APP_ID`
- `HDDT_ENV` là `sandbox` hoặc `live`. Mặc định `sandbox`.

Lấy API key và App ID trên trang chi tiết ứng dụng, tab Kết nối và bảo mật.

Không ghi API key vào file trong thư mục này.

## Tài liệu

- Hướng dẫn chính: `SKILL.md`
- Xác thực: `references/auth.md`
- Trường tạo hoá đơn: `references/fields.md`
- Thay thế và điều chỉnh: `references/adjustments.md`
- Endpoint: `references/endpoints.md`
- Lỗi: `references/errors.md`

Trang tải skill: https://hddt.dev/skill
Tài liệu API: https://hddt.dev/docs
