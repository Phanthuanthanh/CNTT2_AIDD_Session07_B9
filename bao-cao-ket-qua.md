# Báo cáo triển khai S07 Bài 09 — Yêu cầu đổi giữa chừng

Thực hiện theo đúng thứ tự bắt buộc: **kiểm bản hiện tại → sửa spec → lập lại plan → sửa code → kiểm theo spec mới** trên bản sao độc lập [app/](app/).

---

## Bước 1. Kiểm bản hiện tại theo spec cũ (`docs/specs/duration-limit.md`)

Kiểm thử trực tiếp trên API của bản `ex09/app` gốc (trước khi chỉnh sửa bất kỳ tệp nào):

| STT | Tiêu chí của spec cũ | Kết quả thực tế quan sát được | Đánh giá |
|---|---|---|---|
| 1 | Đặt `09:00–11:00` thành công; đặt `09:00–11:01` bị từ chối | `09:00–11:00` trả HTTP `201 {ok: true}`; `09:00–11:01` trả HTTP `400 {error: "Mỗi lịch dài tối đa 2 giờ"}` | **ĐẠT** |
| 2 | Đặt `09:00–09:15` thành công; đặt `09:00–09:14` bị từ chối | `09:00–09:15` trả HTTP `201 {ok: true}`; `09:00–09:14` trả HTTP `400 {error: "Mỗi lịch cần dài ít nhất 15 phút"}` | **ĐẠT** |
| 3 | Đổi giờ một lịch thành `08:00–12:00` (4 giờ) bị từ chối, lịch cũ giữ nguyên | Khi gọi `PATCH /api/bookings/1/reschedule` với `08:00–12:00`, máy chủ trả **HTTP `200 OK`**, hủy lịch cũ `#1` và tạo lịch mới `#6` dài 4 giờ | **KHÔNG ĐẠT** |

**Nguyên nhân không đạt ở Tiêu chí 3**: Trong `server/index.js`, route `POST /api/bookings` có gọi `checkDuration(startTime, endTime)`, nhưng route `PATCH /api/bookings/:id/reschedule` **bỏ sót không gọi `checkDuration`**.

---

## Bước 2. Sửa spec theo tin nhắn mới (`docs/change-request.md`)

Tin nhắn của chị Linh: *"Phòng Mai hay dùng cho đào tạo, cho đặt tối đa 4 tiếng. Hai phòng kia vẫn 2 tiếng. Mấy lịch đã đặt rồi thì thôi, đừng đụng vào."*

Đã cập nhật [app/docs/specs/duration-limit.md](app/docs/specs/duration-limit.md) và **chốt thêm các trường hợp tin nhắn chưa nói**:
1. **Lịch dài đã đặt từ trước**: Giữ nguyên trong cơ sở dữ liệu và hiển thị bình thường, không tự động hủy/cắt ngắn. Tuy nhiên, nếu người dùng chủ động **đổi giờ** lịch đó thì khung giờ mới phải tuân theo giới hạn hiện tại của phòng tương ứng; vi phạm sẽ bị từ chối và lịch cũ giữ nguyên.
2. **Đổi giờ cho Phòng Mai vs các phòng khác**: Quy định 4 giờ (Phòng Mai) và 2 giờ (Phòng Sen, Phòng Trúc) áp dụng đồng nhất cho cả **đặt mới** và **đổi giờ**.
3. **Giới hạn tối thiểu 15 phút**: Giữ nguyên 15 phút cho tất cả các phòng (kể cả Phòng Mai).
4. **Thông báo lỗi và kiểm tra `roomId`**: Thông báo lỗi ghi rõ tên phòng và số giờ tối đa của phòng đó (`"Phòng Mai cho phép đặt tối đa 4 giờ"`, `"Phòng Sen cho phép đặt tối đa 2 giờ"`); máy chủ kiểm tra phòng tồn tại trước khi kiểm thời lượng.

---

## Bước 3. Lập lại plan (`app/docs/plans/duration-limit.md`)

Đã cập nhật [app/docs/plans/duration-limit.md](app/docs/plans/duration-limit.md) gồm 4 task, trong đó **Task 3 sửa trực tiếp chỗ không đạt ở Bước 1**:
- **Task 1 (`server/duration.js`)**: Cập nhật `checkDuration(startTime, endTime, roomName)` hỗ trợ tối đa 240 phút với `Phòng Mai`, 120 phút với các phòng khác, tối thiểu 15 phút cho mọi phòng.
- **Task 2 (`server/index.js` - `POST /api/bookings`)**: Truy vấn phòng theo `roomId` và truyền `room.name` vào `checkDuration`.
- **Task 3 (`server/index.js` - `PATCH /api/bookings/:id/reschedule`) — Sửa lỗi cũ**: `JOIN rooms` lấy `roomName` và gọi `checkDuration(startTime, endTime, existing.roomName)` trước khi kiểm trùng giờ và cập nhật DB.
- **Task 4**: Giữ nguyên `server/db.js` (không đụng lịch cũ), xác nhận giao diện (`BookingForm.jsx`, `MyBookings.jsx`) hiển thị `result.error` và chạy `npm run build` sạch.

---

## Bước 4. Sửa code và kiểm thử theo spec mới

Đã sửa [app/server/duration.js](app/server/duration.js) và [app/server/index.js](app/server/index.js), chạy kiểm thử đơn vị + tích hợp API/SQLite và `npm.cmd run build`:

### Bảng thử theo yêu cầu bài toán
| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy (kết quả chạy thực tế) |
|---|---|---|---|---|
| Phòng Mai | đặt mới | 4 giờ (`08:00–12:00`) | thành công | **HTTP `201 { ok: true }`** — Đạt |
| Phòng Sen | đổi giờ | 2 giờ 1 phút (`09:00–11:01`) | từ chối, lịch cũ còn | **HTTP `400 { error: "Phòng Sen cho phép đặt tối đa 2 giờ" }`**, lịch `#1` (`09:00–10:00`) vẫn còn nguyên — Đạt |

### Các ca kiểm thử bổ sung của spec mới
- **Unit test `checkDuration`**: kiểm tra các mốc `14, 15, 120, 121` phút (Phòng Sen) và `240, 241` phút (Phòng Mai) — tất cả **PASS**.
- **Phòng Mai đặt mới `4 giờ 1 phút` (`08:00–12:01`)**: từ chối HTTP `400` (`"Phòng Mai cho phép đặt tối đa 4 giờ"`).
- **Phòng Mai đổi giờ `4 giờ` (`13:00–17:00`)**: thành công HTTP `200`; đổi giờ `4 giờ 1 phút` (`13:00–17:01`): từ chối HTTP `400`.
- **Phòng Sen / Phòng Trúc đặt mới `2 giờ`**: HTTP `201`; `2 giờ 1 phút`: HTTP `400`; `15 phút`: HTTP `201`; `14 phút`: HTTP `400`.
- **Lịch dài đã có từ trước** (seed một lịch 3 giờ trên Phòng Sen): giữ nguyên trong danh sách & DB sau khi hệ thống chạy quy tắc mới.
- **Build frontend (`npm.cmd run build`)**: build sạch (31 modules, không lỗi).

