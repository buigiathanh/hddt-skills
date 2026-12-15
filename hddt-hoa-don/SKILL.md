---
name: hddt-hoa-don
description: Lập, điều chỉnh, thay thế, tra cứu và tải hoá đơn điện tử qua API hddt.dev. Use when the user mentions hóa đơn, hoá đơn điện tử, invoice, MST, mã số thuế, phát hành, nháp, điều chỉnh tăng, điều chỉnh giảm, điều chỉnh thông tin, thay thế, PDF, XML, or asks to work with hddt.dev invoices.
license: Proprietary. Dùng kèm dịch vụ hddt.dev.
compatibility: Cần gọi được https://sandbox.api.hddt.dev hoặc https://api.hddt.dev, cùng HDDT_API_KEY và HDDT_APP_ID. Script đi kèm cần Node.js 18 trở lên.
metadata:
  author: hddt.dev
  version: "1.0.0"
  homepage: https://hddt.dev/skill
---

# Hoá đơn điện tử hddt.dev

Làm việc với hoá đơn điện tử Việt Nam qua REST API của hddt.dev. Chỉ dùng endpoint, tên trường và giá trị trong skill này. Không bịa field, không đổi sang tên tiếng Việt của nhà cung cấp, không gửi header `provider`.

Trả lời người dùng bằng tiếng Việt, trừ khi họ viết bằng ngôn ngữ khác. Tên trường JSON giữ tiếng Anh đúng như tài liệu.

## Khi nào dùng

Dùng skill khi người dùng muốn:

- Tra mã số thuế người mua
- Xem ứng dụng, mẫu hoá đơn hoặc hạn mức
- Tạo hoá đơn mới, lưu nháp, ký nháp hoặc phát hành
- Thay thế hoặc điều chỉnh hoá đơn đã có số
- Liệt kê hoá đơn, tải PDF hoặc XML
- Xoá hoá đơn còn ở trạng thái nháp

Không dùng skill này để quản lý mẫu hoá đơn, webhook, hay cập nhật hồ sơ ứng dụng. Những việc đó nằm ngoài phạm vi gói này.

## Bảo mật

- API key, App ID và token chỉ dùng để gọi API. Không ghi chúng vào file trong skill, không nhắc lại đầy đủ trong câu trả lời, không đưa vào log.
- Nếu người dùng dán key vào hội thoại, dùng cho request rồi nhắc họ thu hồi nếu hội thoại có thể bị chia sẻ.
- Ưu tiên biến môi trường `HDDT_API_KEY`, `HDDT_APP_ID`, và `HDDT_ENV` (`sandbox` hoặc `live`).
- Không gửi username hoặc password nhà cung cấp. API lấy token không nhận các giá trị đó.
- Gọi từ môi trường thực thi. Không hướng dẫn nhúng key vào trang web công khai.

## Môi trường

| Môi trường | Host | API key |
|---|---|---|
| Sandbox (mặc định) | `https://sandbox.api.hddt.dev` | tiền tố `hddt_test_` |
| Live | `https://api.hddt.dev` | tiền tố `hddt_live_` |

- Mặc định làm trên sandbox. Hoá đơn sandbox không gửi cơ quan thuế.
- Key và host phải cùng môi trường. Gửi chéo bị từ chối.
- Token lấy trên host nào chỉ gọi lại host đó. App ID dùng chung cho hai môi trường.
- Chỉ gọi Live khi người dùng yêu cầu phát hành thật và xác nhận môi trường. Đổi Live thì đổi cả host, API key và token.
- Nếu chưa rõ môi trường, hỏi một lần rồi tiếp tục trên sandbox.

Chi tiết header: [references/auth.md](references/auth.md).

## Chuẩn bị

1. Xác nhận đã có `HDDT_API_KEY` và `HDDT_APP_ID`. Thiếu thì hỏi người dùng, không tự tạo giá trị giả để gọi API thật.
2. Nếu chạy được lệnh, dùng script trong skill. Đường dẫn tương đối từ thư mục skill:

```bash
node scripts/hddt.mjs app
```

3. Nếu không chạy được lệnh hoặc không gọi được mạng, soạn request đúng và nói rõ người dùng cần chạy ở backend của họ. Không giả vờ đã tạo hoá đơn.
4. Đọc [references/endpoints.md](references/endpoints.md) khi cần method, path hoặc query.
5. Đọc [references/fields.md](references/fields.md) trước khi tự soạn body tạo hoá đơn.
6. Đọc [references/adjustments.md](references/adjustments.md) khi `invoice_type` khác 0.
7. Đọc [references/errors.md](references/errors.md) khi API trả lỗi.

## Thứ tự gọi

Bỏ qua bước nếu đã có dữ liệu còn hiệu lực.

1. `GET /v1/apps` — đối chiếu ứng dụng, môi trường và trạng thái. Cần `x-api-key` và `x-app-id`. Không cần token.
2. `GET /v1/tax-codes/{mst}` — khi có MST người mua. Chỉ điền tên và địa chỉ khi `status` là `active`. Không cần token.
3. `POST /v1/invoices/token` — lấy token. Không có body. Token mặc định còn khoảng 1 giờ. Lấy lại khi hết hạn hoặc API hoá đơn trả 401.
4. `GET /v1/invoices/templates?year=YYYY` — lấy `id` mẫu để gửi vào `template_id`. Năm mặc định là năm hiện tại theo lịch Việt Nam.
5. `GET /v1/invoices/quota` — xem `remaining` trước khi tạo nhiều hoá đơn, hoặc khi người dùng hỏi còn bao nhiêu.
6. Tạo hoá đơn, rồi ký, tải file, liệt kê hoặc xoá nháp theo yêu cầu.

Các API hoá đơn sau bước lấy token gửi `Authorization: Bearer <token>`, `x-api-key` và `x-app-id`.

## Tra mã số thuế

- Sandbox dùng bộ MST mẫu `0000000000-xxx`. MST đang hoạt động để thử: `0000000000-111`.
- MST 10 số tra đúng đơn vị đó. Chi nhánh gửi dạng `XXXXXXXXXX-XXX`.
- Chỉ dùng `name` và `address` khi `status` là `active`.
- `suspended`, `inactive`, `closed`, `unknown`: báo trạng thái và hỏi người dùng trước khi tạo hoá đơn.
- Khi có `buyer.tax_code`, `name` và `address` phải khớp thông tin đã đăng ký của MST đó.

## Tạo hoá đơn

Trước khi gửi, tóm tắt người mua, dòng hàng, thuế và tổng tiền. Chờ người dùng xác nhận nếu họ chưa yêu cầu gửi ngay, hoặc nếu sắp phát hành trên Live.

Quy tắc:

- `invoice_type` bắt buộc: `0` mới, `1` thay thế, `2` điều chỉnh tăng, `3` điều chỉnh giảm, `4` điều chỉnh thông tin, `5` điều chỉnh tăng và giảm.
- `issue_mode`: `0` lưu nháp, `1` tạo và phát hành. Nếu người dùng chưa nói, dùng `0` trên sandbox. Không tự phát hành Live.
- `currency` bắt buộc: `VND`, `USD` hoặc `CAD`. `exchange_rate` bắt buộc. Với `VND`, gửi `1`.
- `template_id` lấy từ danh sách mẫu đã duyệt số lượng. Không tự ghép ký hiệu nếu chưa đọc danh sách, trừ khi người dùng đưa đúng mã.
- `items` bắt buộc. Mỗi dòng hàng hoá dùng `item_type` `1`, trừ khuyến mãi `2`, chiết khấu `3`, ghi chú `4`.
- `invoice_type` `0` không gửi `related_invoice_id`.
- `invoice_type` từ `1` đến `5` bắt buộc `related_invoice_id` là UUID `data.id` của hoá đơn gốc. Hoá đơn gốc phải đã phát hành và đã có số.
- Gửi `Idempotency-Key` là UUID mới cho mỗi lần tạo. Khi thử lại cùng nội dung, giữ nguyên key đó.
- `reference` nếu có thì tối đa 20 ký tự và duy nhất trong ứng dụng.
- Tổng `subtotal`, `tax_total`, `total` phải khớp dòng hàng. `trade_discount` và `other_deduction` gửi `0` khi không dùng.
- Không gửi vé, hàng đặc trưng hoặc trường ngoài danh sách trong [references/fields.md](references/fields.md).
- Tên, MST và địa chỉ người bán lấy từ tài khoản đã gắn ứng dụng. Chỉ gửi `seller_store_code` và `seller_store_name` khi người dùng nêu điểm bán.

Tính tiền từng dòng khi người dùng chưa đưa đủ số:

- `amount_before_discount` = `quantity` × `unit_price`
- `discount_amount` = `amount_before_discount` × `discount_rate` / 100, hoặc `0` khi không chiết khấu. `discount_rate` là phần trăm.
- `amount` = `amount_before_discount` − `discount_amount`
- `tax_amount` = `amount` × `vat_rate` / 100 khi `vat_rate` là `5`, `8`, `10` hoặc `3.5`. Khi `vat_rate` là `0`, `-1` hoặc `-2`, `tax_amount` là `0`.
- `line_total` = `amount` + `tax_amount`
- `subtotal` = tổng `amount`. `tax_total` = tổng `tax_amount`. `total` = `subtotal` − `trade_discount` − `other_deduction` + `tax_total`, cộng thêm `fees[].amount` nếu có phí.
- Với `VND`, làm tròn tiền về đồng nếu người dùng không yêu cầu số lẻ. Giữ dấu âm đúng như quy tắc điều chỉnh.
- Nếu người dùng đã đưa số tiền, giữ số của họ và kiểm tra tổng. Lệch thì báo, không lặng lẽ sửa số liệu nghiệp vụ.

`vat_rate` chỉ nhận: `-2` không kê khai, `-1` không chịu thuế, `0`, `5`, `8`, `10`, `3.5`.

Mẫu body: [assets/invoice-new.json](assets/invoice-new.json). Các mẫu điều chỉnh nằm cùng thư mục `assets/`. Thay `template_id`, người mua, dòng hàng và `related_invoice_id` bằng dữ liệu thật. Không gửi UUID mẫu trong file nếu chưa đối chiếu hoá đơn gốc.

Kiểm tra số tiền trước khi gửi:

```bash
node scripts/check-amounts.mjs assets/invoice-new.json
```

Tạo hoá đơn từ file JSON:

```bash
node scripts/hddt.mjs create --file assets/invoice-new.json
```

## Sau khi tạo

Khi thành công, `success` là `true`. Giữ lại:

- `data.id` — UUID. Dùng để tải file, xoá nháp, và làm `related_invoice_id` sau này.
- `data.invoice_code` nếu có. API ký nháp nhận `invoice_code` là UUID lấy từ `data.id`.
- `data.number` — số hoá đơn.
- `data.lookup_code` — mã tra cứu.
- `data.pdf_url` — có khi hoá đơn có MST người mua, kể cả nháp.
- `data.xml_url` — chỉ có khi đã phát hành.

Ký nháp khi người dùng muốn ký hoá đơn đã lưu với `issue_mode` `0`:

```bash
node scripts/hddt.mjs sign --id <data.id>
```

Không ký lại hoá đơn đã phát hành.

Tải file. Phản hồi là file, không phải JSON:

```bash
node scripts/hddt.mjs download --id <data.id> --format pdf --out hoa-don.pdf
node scripts/hddt.mjs download --id <data.id> --format xml --out hoa-don.xml
```

`format` chỉ nhận `pdf` hoặc `xml`. PDF để xem và in. XML để lưu trữ và đối soát. Nháp và hoá đơn đã phát hành đều tải được nếu thuộc ứng dụng.

Liệt kê hoá đơn. `template_id` bắt buộc. Khoảng `issued_from` đến `issued_to` tối đa 10 ngày, định dạng `yyyy-MM-dd`, tính cả hai đầu:

```bash
node scripts/hddt.mjs list --template 1C26TAA --from 2026-12-01 --to 2026-12-10
```

Xoá nháp chỉ khi người dùng xác nhận. Chỉ xoá hoá đơn `issue_mode` `0` chưa phát hành. Thao tác không hoàn tác. Hoá đơn đã phát hành không xoá bằng API này.

```bash
node scripts/hddt.mjs delete --id <data.id>
```

## Thay thế và điều chỉnh

Chọn đúng `invoice_type`. Chi tiết và dấu tiền: [references/adjustments.md](references/adjustments.md).

| Nhu cầu | invoice_type | Tiền trên hoá đơn này |
|---|---|---|
| Bán mới | 0 | Toàn bộ giá trị, số dương |
| Hoá đơn đã phát hành sai, lập lại cho đúng | 1 | Toàn bộ nội dung đúng, số dương |
| Cộng thêm tiền hoặc số lượng | 2 | Chỉ phần tăng, số dương |
| Giảm số lượng, đơn giá hoặc thuế suất | 3 | Theo từng trường hợp giảm |
| Sai tên, địa chỉ, MST hoặc thông tin chữ; tiền không đổi | 4 | Mọi số tiền bằng 0 |
| Vừa thêm hàng vừa bớt hàng | 5 | Dòng tăng dương, dòng giảm âm |

Với loại 4: mỗi dòng `item_type` là `4`, không gửi mã hàng và đơn vị tính, nội dung đúng của người mua gửi trong `buyer`, dòng ghi chú mô tả phần cần sửa.

Tìm hoá đơn gốc bằng danh sách nếu người dùng chỉ nhớ số hoá đơn hoặc tên khách. `related_invoice_id` luôn là UUID, không phải số hoá đơn.

## Kết quả cần báo lại

Sau mỗi việc, nói ngắn:

- Đã làm gì, trên sandbox hay Live
- `id`, số hoá đơn, mã tra cứu nếu có
- Trạng thái nháp hay đã phát hành
- Link PDF/XML nếu API trả về
- Lỗi và việc người dùng cần sửa, nếu thất bại

Không nói đã phát hành nếu chỉ mới lưu nháp. Không nói đã gửi cơ quan thuế khi đang ở sandbox.

## Lệnh script

Chạy từ thư mục chứa `SKILL.md`, hoặc dùng đường dẫn đầy đủ tới script.

```bash
node scripts/hddt.mjs app
node scripts/hddt.mjs tax --mst 0000000000-111
node scripts/hddt.mjs templates --year 2026
node scripts/hddt.mjs quota
node scripts/hddt.mjs create --file ./hoa-don.json
node scripts/hddt.mjs list --template 1C26TAA --from 2026-12-01 --to 2026-12-10
node scripts/hddt.mjs sign --id <uuid>
node scripts/hddt.mjs download --id <uuid> --format pdf --out hoa-don.pdf
node scripts/hddt.mjs delete --id <uuid>
```

Script tự lấy token khi lệnh cần, và không in API key hay token. `HDDT_ENV=live` chuyển sang host Live. `HDDT_TOKEN` nếu có thì được dùng lại; nếu không, script lấy token mới.

## Khi thiếu dữ liệu

Hỏi đủ phần còn thiếu trước khi tạo, theo thứ tự: môi trường, người mua, hàng hoá, số lượng, đơn giá, thuế suất, nháp hay phát hành, và hoá đơn gốc nếu đang thay thế hoặc điều chỉnh.

Không bịa MST, số tiền, hay UUID hoá đơn gốc.
