# Thay thế và điều chỉnh

`related_invoice_id` là `data.id` của hoá đơn gốc. Bắt buộc khi `invoice_type` từ 1 đến 5. Hoá đơn gốc phải đã phát hành và đã có số. Ứng dụng phải đang dùng đúng nhà cung cấp đã phát hành hoá đơn gốc.

`issue_mode` độc lập với `invoice_type`: `0` lưu nháp, `1` phát hành.

Thay UUID, `template_id`, người mua và số liệu trong `assets/` bằng dữ liệu thật trước khi gửi. UUID trong file mẫu chỉ là chỗ giữ chỗ.

## 0 — Hoá đơn mới

Dùng khi phát sinh một lần bán chưa có hoá đơn. Không gửi `related_invoice_id`. Tiền là toàn bộ giá trị khách phải trả, số dương.

Mẫu: `assets/invoice-new.json`

## 1 — Thay thế

Dùng khi hoá đơn đã phát hành sai và phải lập lại toàn bộ cho đúng. Hoá đơn gốc không còn là hoá đơn có giá trị. Ghi đủ nội dung đúng, không ghi phần chênh lệch.

Ví dụ: hoá đơn gốc ghi 1 gói, bán thật là 2 gói. Hoá đơn thay thế ghi 2 gói và toàn bộ tiền đúng.

Mẫu: `assets/invoice-replace.json`

## 2 — Điều chỉnh tăng

Dùng khi hoá đơn gốc đúng, sau đó cần cộng thêm tiền hoặc số lượng. Chỉ ghi phần tăng thêm, số dương. Không ghi lại toàn bộ hoá đơn gốc.

Mẫu: `assets/invoice-adjust-increase.json`

## 3 — Điều chỉnh giảm

Dùng khi hoá đơn gốc đúng, sau đó cần giảm một phần. Không ghi lại toàn bộ hoá đơn gốc.

| Trường hợp | quantity | unit_price | vat_rate | Thành tiền, thuế, tổng |
|---|---|---|---|---|
| Giảm số lượng | Số âm bằng phần trả | Số dương như gốc | Thuế suất gốc | Số âm theo phần giảm |
| Giảm đơn giá | Số dương, thường là 1 | Số âm bằng phần giảm giá | Thuế suất gốc | Số âm theo phần giảm giá |
| Giảm thuế suất | Số dương như gốc | Số dương như gốc | Thuế suất mới | Thành tiền trước thuế giữ như gốc; tiền thuế và tổng theo thuế suất mới |

Mẫu:

- `assets/invoice-adjust-decrease-quantity.json`
- `assets/invoice-adjust-decrease-price.json`
- `assets/invoice-adjust-decrease-vat.json`

## 4 — Điều chỉnh thông tin

Dùng khi chỉ sai thông tin chữ: tên, địa chỉ, mã số thuế, email hoặc thông tin người mua khác. Tiền trên hoá đơn gốc vẫn đúng, nên mọi số tiền trên hoá đơn này bằng 0.

- Mỗi dòng `item_type` bằng `4`
- Không gửi mã hàng và đơn vị tính
- Tên dòng mô tả nội dung cần sửa
- Thông tin đúng gửi trong `buyer`
- Khi có `buyer.tax_code`, `name` và `address` phải khớp thông tin đã đăng ký của MST đó

Mẫu: `assets/invoice-adjust-info.json`

## 5 — Điều chỉnh tăng và giảm

Dùng khi cùng một lần vừa thêm hàng vừa bớt hàng. Dòng tăng là số dương. Dòng giảm là số âm. Tổng thanh toán là hiệu của các dòng, có thể dương hoặc âm.

Mẫu: `assets/invoice-adjust-both.json`

## Chọn loại

Hỏi người dùng nếu chưa rõ hoá đơn gốc sai toàn bộ, chỉ cần cộng thêm, chỉ cần giảm, chỉ sai thông tin chữ, hay vừa tăng vừa giảm.

- Sai toàn bộ nội dung đã phát hành: loại 1
- Cộng thêm: loại 2
- Khách trả hàng hoặc bớt số lượng: loại 3, giảm số lượng
- Giảm giá trên hoá đơn đã xuất: loại 3, giảm đơn giá
- Hạ thuế suất: loại 3, giảm thuế suất
- Sai tên, MST, địa chỉ, tiền đúng: loại 4
- Vừa trả hàng vừa mua thêm: loại 5
