# Endpoint

Host sandbox: `https://sandbox.api.hddt.dev`
Host Live: `https://api.hddt.dev`

## Ứng dụng

`GET /v1/apps`

Header: `x-api-key`, `x-app-id`.

Trả `id`, `name`, `status` (`active` hoặc `paused`), `tax_code`, `company_name`, `environment` (`sandbox` hoặc `live`).

## Mã số thuế

`GET /v1/tax-codes/{mst}`

Header: `x-api-key`, `x-app-id`. Không dùng token.

Trả `tax_code`, `name`, `address`, `status`, `status_label`.

Sandbox:

| MST | Kết quả |
|---|---|
| `0000000000-111` | `active` |
| `0000000000-222` | `suspended` |
| `0000000000-333` | `inactive` |
| `0000000000-444` | `closed` |
| `0000000000-555` | `unknown` |
| `0000000000-000` | 404 |
| `0000000000-999` | 503 |

## Token

`POST /v1/invoices/token`

Header: `x-api-key`, `x-app-id`. Không có body.

## Mẫu đã duyệt

`GET /v1/invoices/templates?year=2026`

Header: token, `x-api-key`, `x-app-id`. `year` bắt buộc, 4 chữ số.

## Hạn mức

`GET /v1/invoices/quota`

Header: token, `x-api-key`, `x-app-id`.

Trả `total` và `remaining`. Đây là hạn mức tổng, không phải số lượng từng mẫu.

## Tạo hoá đơn

`POST /v1/invoices`

Header: token, `x-api-key`, `x-app-id`, `Content-Type: application/json`. Nên gửi `Idempotency-Key`.

## Danh sách

`GET /v1/invoices`

Header: token, `x-api-key`, `x-app-id`. Query: xem `references/fields.md`.

## Ký nháp

`POST /v1/invoices/sign`

Body:

```json
{ "invoice_code": "<data.id của hoá đơn nháp>" }
```

## Tải file

`GET /v1/invoices/{id}/download?format=pdf`

`format` là `pdf` hoặc `xml`. `id` là UUID `data.id`. Thành công thì body là file.

## Xoá nháp

`DELETE /v1/invoices/{id}`

`id` là UUID của hoá đơn nháp chưa phát hành.

## Hạn mức và giới hạn gọi

- Hết hạn mức của môi trường đang gọi: HTTP 402.
- Vượt số request cho phép: HTTP 429. Chờ theo header `Retry-After`, đơn vị giây. Không gửi dồn ngay.
- Ứng dụng mới có hạn mức thử trên sandbox. Sandbox không trừ vào sổ Live.
