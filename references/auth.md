# Xác thực

Mỗi API chỉ dùng một kiểu header. Key và host phải cùng môi trường.

## Header theo nhóm API

| Việc | Header |
|---|---|
| Thông tin ứng dụng, lấy token, tra cứu mã số thuế | `x-api-key` và `x-app-id` |
| Mẫu, hạn mức, tạo, danh sách, ký, tải, xoá nháp | `Authorization: Bearer <token>`, `x-api-key`, `x-app-id` |

Không gửi `Authorization` khi lấy token, xem ứng dụng, hoặc tra mã số thuế.

## API key

Gửi nguyên chuỗi trong header `x-api-key`. Không thêm chữ Bearer vào `x-api-key`.

- Sandbox: tiền tố `hddt_test_`, host `https://sandbox.api.hddt.dev`
- Live: tiền tố `hddt_live_`, host `https://api.hddt.dev`

`app_id` là UUID của ứng dụng.

## Lấy token

`POST /v1/invoices/token`

Header: `x-api-key`, `x-app-id`. Không có body.

Phản hồi có `token`, `token_type` là `Bearer`, `expires_in` (mặc định 3600), `expires_at`.

Dùng token cho đến khi hết hạn. Khi còn dưới một phút, hoặc khi API hoá đơn trả 401, lấy token mới.

Ví dụ:

```bash
curl -X POST https://sandbox.api.hddt.dev/v1/invoices/token \
  -H "x-api-key: $HDDT_API_KEY" \
  -H "x-app-id: $HDDT_APP_ID"
```

## Gọi API hoá đơn

```bash
curl "https://sandbox.api.hddt.dev/v1/invoices/templates?year=2026" \
  -H "Authorization: Bearer $HDDT_TOKEN" \
  -H "x-api-key: $HDDT_API_KEY" \
  -H "x-app-id: $HDDT_APP_ID"
```

Khi tạo hoá đơn, gửi thêm `Content-Type: application/json` và `Idempotency-Key`.

## Tra cứu mã số thuế

```bash
curl https://sandbox.api.hddt.dev/v1/tax-codes/0000000000-111 \
  -H "x-api-key: $HDDT_API_KEY" \
  -H "x-app-id: $HDDT_APP_ID"
```

## Lỗi xác thực thường gặp

- 401: thiếu hoặc sai key, token hết hạn, key không cùng ứng dụng với token, hoặc ứng dụng chưa được gắn tài khoản nhà cung cấp khi lấy token.
- 403: key không thuộc ứng dụng, key và host khác môi trường, ứng dụng đang tạm dừng, hoặc Live chưa được bật.
- 404: không có ứng dụng khớp `app_id`.
