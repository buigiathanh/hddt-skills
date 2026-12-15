# Trường tạo hoá đơn

`POST /v1/invoices`. Tên trường tiếng Anh. Chỉ gửi trường có trong danh sách này.

## Body

| Trường | Kiểu | Bắt buộc | Ý nghĩa |
|---|---|---|---|
| `issue_mode` | integer | không | `0` lưu nháp. `1` tạo và phát hành. |
| `invoice_type` | integer | có | `0` mới. `1` thay thế. `2` điều chỉnh tăng. `3` điều chỉnh giảm. `4` điều chỉnh thông tin. `5` điều chỉnh tăng và giảm. |
| `template_id` | string | không | Mã mẫu từ API lấy mẫu, ví dụ `1C26TAA`. Nên luôn gửi. |
| `issued_at` | date-time | không | Ngày lập hoá đơn. |
| `currency` | string | có | `VND`, `USD` hoặc `CAD`. |
| `exchange_rate` | number | có | Tỷ giá. Với `VND` gửi `1`. |
| `payment_method` | string | không | Hình thức thanh toán. |
| `lookup_code` | string | không | Mã tra cứu. Tối đa 100 ký tự. |
| `lookup_code_duplicate_policy` | integer | không | `0` trùng thì không tạo. `1` trùng thì xoá hoá đơn chưa phát hành; đã phát hành thì không tạo. Bỏ trống thì không kiểm tra. |
| `reference` | string | không | Mã tham chiếu trên hệ thống của người dùng. Duy nhất trong ứng dụng. Tối đa 20 ký tự. |
| `reference_duplicate_policy` | integer | không | `0` hoặc `1`, hoặc bỏ trống: trùng thì từ chối. `2`: trùng thì xoá hoá đơn chưa phát hành; đã phát hành thì từ chối. |
| `note` | string | không | Ghi chú. Tối đa 255 ký tự. |
| `related_invoice_id` | string | khi loại khác 0 | UUID `data.id` của hoá đơn gốc. Không gửi khi `invoice_type` là `0`. |
| `subtotal` | number | có | Tổng tiền trước thuế. |
| `trade_discount` | number | có | Tổng chiết khấu thương mại. Không có thì gửi `0`. |
| `other_deduction` | number | có | Tổng giảm trừ khác. Không có thì gửi `0`. |
| `tax_total` | number | có | Tổng tiền thuế. |
| `total` | number | có | Tổng thanh toán bằng số. |
| `total_in_words` | string | không | Tổng thanh toán bằng chữ. Tối đa 255 ký tự. |
| `buyer` | object | không | Người mua. |
| `items` | array | có | Dòng hàng hoá, dịch vụ. |
| `fees` | array | không | Phí, lệ phí. |
| `seller_store_code` | string | không | Mã cửa hàng. Tối đa 50 ký tự. |
| `seller_store_name` | string | không | Tên cửa hàng. Tối đa 400 ký tự. |

## Người mua (`buyer`)

Mọi trường đều tuỳ chọn. Có thể lấy `name`, `tax_code` và `address` từ API tra cứu mã số thuế.

| Trường | Ý nghĩa |
|---|---|
| `name` | Tên đơn vị hoặc tên khách. Tối đa 100 ký tự. |
| `tax_code` | MST người mua. Tối đa 14 ký tự. |
| `address` | Địa chỉ. Tối đa 400 ký tự. |
| `code` | Mã khách hàng. Tối đa 100 ký tự. |
| `phone` | Số điện thoại. Tối đa 20 ký tự. |
| `email` | Email. Tối đa 50 ký tự. |
| `contact_name` | Họ tên người mua hàng. Tối đa 100 ký tự. |
| `bank_account` | Số tài khoản. |
| `bank_name` | Tên ngân hàng. |
| `citizen_id` | Số định danh cá nhân. Tối đa 12 ký tự. |
| `budget_unit_code` | Mã đơn vị quan hệ ngân sách. Tối đa 7 ký tự. |
| `passport` | Số hộ chiếu. Tối đa 20 ký tự. |

## Dòng hàng (`items`)

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `item_type` | có | `1` hàng hoá, dịch vụ. `2` khuyến mãi. `3` chiết khấu. `4` ghi chú. Loại hoá đơn `4` dùng `item_type` `4`. |
| `line_number` | có | Số thứ tự dòng, bắt đầu từ 1. |
| `code` | không | Mã hàng. Tối đa 50 ký tự. |
| `name` | có | Tên hàng hoá, dịch vụ. Tối đa 500 ký tự. |
| `unit` | không | Đơn vị tính. Tối đa 50 ký tự. |
| `quantity` | có | Số lượng. |
| `unit_price` | có | Đơn giá. |
| `amount_before_discount` | có | Thành tiền trước thuế, trước chiết khấu. |
| `discount_rate` | có | Tỷ lệ chiết khấu, đơn vị phần trăm. Không có thì gửi `0`. |
| `discount_amount` | có | Số tiền chiết khấu. Không có thì gửi `0`. |
| `amount` | có | Thành tiền trước thuế, sau chiết khấu. |
| `vat_rate` | có | `-2`, `-1`, `0`, `5`, `8`, `10`, hoặc `3.5`. |
| `tax_amount` | có | Tiền thuế của dòng. |
| `line_total` | có | Tiền sau thuế của dòng. |

## Phí (`fees`)

| Trường | Ý nghĩa |
|---|---|
| `name` | Tên loại phí. Tối đa 100 ký tự. |
| `amount` | Tiền phí. |

## Phản hồi thành công

- `success`: `true`
- `data.id`: UUID của hoá đơn
- `data.number`: số hoá đơn
- `data.lookup_code`: mã tra cứu
- `data.pdf_url`: có khi tạo thành công, kể cả nháp, và có MST người mua
- `data.xml_url`: chỉ có khi phát hành
- `error_code`: chuỗi rỗng khi thành công
- `message`: thông báo

Khi thất bại nghiệp vụ, `success` là `false`, `error_code` và `message` mô tả lý do.

## Mẫu hoá đơn

`GET /v1/invoices/templates?year=2026`

Mỗi phần tử có `id` để gửi vào `template_id`, cùng `form`, `serial`, `year`, `has_tax_authority_code`, `invoice_type`.

Danh sách này chỉ trả mẫu đã được duyệt số lượng. Mảng rỗng nghĩa là chưa có mẫu dùng được trong năm đó. Không tự tạo mẫu trong skill này; báo người dùng kiểm tra mẫu trên ứng dụng.

## Danh sách hoá đơn

Mỗi phần tử dùng cùng tên trường với body tạo hoá đơn, kèm `invoice_code` (UUID, cùng `data.id`), `number`, `lookup_code`, `status`.

Bộ lọc query:

- `template_id` bắt buộc
- `issued_from`, `issued_to`: `yyyy-MM-dd`, khoảng tối đa 10 ngày
- `number`: số hoá đơn
- `invoice_code`: UUID
- `invoice_kind`: `-1` tất cả kể cả nháp, `0` tất cả không gồm nháp, `1` nháp, `2` mới, `3` xoá bỏ, `4` thay thế, `5` bị thay thế, `6` điều chỉnh tăng, `7` điều chỉnh giảm, `8` điều chỉnh thông tin, `9` điều chỉnh tăng và giảm, `10` bị điều chỉnh
- `status`: `-1` tất cả kể cả nháp, `0` tất cả không gồm nháp, `1` nháp, `2` lỗi ký, `3` chưa gửi cơ quan thuế, `4` đã cấp mã hoặc đã tiếp nhận, `5` cơ quan thuế chưa phản hồi, `6` không đủ điều kiện cấp mã hoặc tiếp nhận
- `customer`: khớp `buyer.name`, `buyer.tax_code`, `buyer.contact_name` hoặc `reference`
