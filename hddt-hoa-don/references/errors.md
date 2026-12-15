# Lỗi

Đọc mã HTTP trước. 2xx là request được chấp nhận. 4xx cần sửa request. 5xx có thể thử lại sau.

Lỗi xác thực, định dạng và giới hạn trả JSON có `error.code` và `error.message`.

```json
{
  "error": {
    "code": "unauthorized",
    "message": "Thiếu xác thực."
  }
}
```

Tạo hoá đơn, ký và danh sách còn có dạng nghiệp vụ: `success` là `false`, kèm `error_code` và `message`. Đó không phải `error.code`.

## Mã thường gặp

| HTTP | Mã | Việc cần làm |
|---|---|---|
| 400 | `bad_request` | Kiểm tra JSON và tham số bắt buộc. |
| 401 | `unauthorized` | Kiểm tra key, App ID, môi trường. Lấy token mới nếu hết hạn. |
| 402 | — | Hết hạn mức của môi trường đang gọi. Dừng tạo thêm và báo người dùng. |
| 403 | `forbidden` | Key không thuộc ứng dụng, sai môi trường, ứng dụng tạm dừng, hoặc Live chưa bật. |
| 404 | `not_found` | Không thấy ứng dụng, mẫu, hoá đơn gốc, hoặc MST. |
| 409 | `conflict` | Trùng `Idempotency-Key` với nội dung khác, hoặc trùng `reference` / mã tra cứu theo chính sách đang gửi. |
| 422 | `validation_error` | Sửa trường không hợp lệ: thiếu bắt buộc, `vat_rate` ngoài danh mục, `related_invoice_id` sai, `year` sai, thiếu `format`. |
| 429 | `rate_limited` | Chờ `Retry-After` rồi gửi lại. |
| 500 | `internal_error` | Thử lại sau. |
| 503 | `provider_unavailable` | Tra cứu mã số thuế chưa thực hiện được. Thử lại sau. |

## Không thử lại mọi lỗi

- 401: sửa xác thực hoặc lấy token mới, rồi mới gọi lại.
- 422: sửa dữ liệu. Gửi lại nguyên body cũ sẽ lỗi tiếp.
- 409 với cùng `Idempotency-Key` và nội dung đã đổi: dùng key mới cho nội dung mới. Cùng key và cùng nội dung thì đó là lần gửi lại của request đã tạo.
- 402: không thử lại cho đến khi còn hạn mức.
- 429: chờ, không gửi dồn.
- 5xx: có thể gửi lại. Khi tạo hoá đơn, giữ nguyên `Idempotency-Key` của lần gửi đó.

## Khi nào dừng và hỏi

- MST không `active`
- Danh sách mẫu rỗng
- Không tìm thấy hoá đơn gốc, hoặc hoá đơn gốc chưa có số
- Người dùng chưa xác nhận xoá nháp
- Người dùng chưa xác nhận phát hành Live
- Số tiền người dùng đưa không khớp tổng dòng hàng
