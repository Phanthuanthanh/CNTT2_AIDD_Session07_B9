# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Kiểm tra bản hiện tại `ex09/app` theo đủ 3 tiêu chí của `docs/specs/duration-limit.md` trước khi sửa bất kỳ tệp nào. | Agent sao chép `ex09/app`, chạy server và kiểm thử cả 3 tiêu chí: Tiêu chí 1 & 2 đạt; Tiêu chí 3 (đổi giờ thành `08:00–12:00`) **không đạt** do `PATCH /api/bookings/:id/reschedule` thiếu `checkDuration`. | Đọc lại log chạy script kiểm thử (`201`, `400`, và `200 OK` ở thao tác đổi giờ 4h) và đối chiếu trực tiếp dòng 69–115 của `server/index.js`. |
| 2 | Đọc `docs/change-request.md`, sửa `docs/specs/duration-limit.md` theo tin nhắn mới và chốt thêm các trường hợp tin nhắn chưa nói; sau đó lập lại `docs/plans/duration-limit.md` bao gồm cả việc sửa lỗi đổi giờ ở Bước 1. | Agent cập nhật spec với giới hạn theo phòng (Phòng Mai 4 giờ, các phòng khác 2 giờ, tối thiểu 15 phút), chốt cách xử lý lịch dài đã đặt từ trước và lời báo lỗi theo phòng; cập nhật plan 4 task gồm Task 3 sửa `PATCH /api/bookings/:id/reschedule`. | Đọc rà soát toàn bộ `docs/specs/duration-limit.md` và `docs/plans/duration-limit.md`, đối chiếu với `docs/change-request.md` và lỗi đã phát hiện ở Bước 1. |
| 3 | Sửa `server/duration.js` và `server/index.js` đúng theo plan mới, chạy kiểm thử toàn bộ tiêu chí spec mới (gồm Phòng Mai đặt mới 4 giờ, Phòng Sen đổi giờ 2 giờ 1 phút) và chạy `npm run build`. | Agent sửa `checkDuration` nhận thêm `roomName`, cập nhật cả `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule`, giữ nguyên DB lịch cũ; chạy test integration và `vite build` đều pass. | Kiểm tra log unit + integration test (`Phòng Mai đặt mới 4h: 201`, `Phòng Sen đổi giờ 2h01: 400`, lịch cũ `#1` còn nguyên, lịch dài 3h có từ trước còn nguyên) và kết quả `npm.cmd run build`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Lịch dài đã đặt từ trước (vượt giới hạn 2 giờ ở Phòng Sen/Trúc) | Giữ nguyên trong DB và hiển thị bình thường; chỉ áp dụng giới hạn theo phòng nếu người dùng bấm **Đổi giờ** cho lịch đó. | Tin nhắn chị Linh nêu *"Mấy lịch đã đặt rồi thì thôi, đừng đụng vào"*; giữ nguyên lịch cũ tránh mất dữ liệu đã hẹn, nhưng khi đổi sang khung giờ mới phải theo quy tắc hiện hành. |
| Quy định tối đa khi **Đổi giờ** ở Phòng Mai | Phòng Mai được đổi giờ tối đa 4 giờ; các phòng khác tối đa 2 giờ. | Đồng bộ quy tắc giữa đặt mới và đổi giờ theo đúng đặc thù phòng đào tạo của Phòng Mai. |
| Giới hạn tối thiểu cho Phòng Mai | Vẫn giữ tối thiểu **15 phút** như các phòng khác. | Tin nhắn chỉ nới trần tối đa cho Phòng Mai lên 4 tiếng, không bỏ ngưỡng tối thiểu chống đặt nhầm. |
| Thông báo lỗi và kiểm `roomId` | Kiểm tra phòng tồn tại trước (`400` nếu không có phòng); thông báo ghi rõ tên phòng và số giờ tối đa (vd. `"Phòng Mai cho phép đặt tối đa 4 giờ"`). | Người dùng biết ngay giới hạn áp dụng cho phòng mình đang chọn thay vì chỉ thấy một mức chung. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Ở bản `ex09/app` ban đầu (do agent trước làm theo plan cũ), agent chỉ gắn `checkDuration` vào `POST /api/bookings` mà bỏ sót `PATCH /api/bookings/:id/reschedule`, dù spec cũ ghi rõ áp dụng cho cả **đặt mới** và **đổi giờ** — nguyên nhân là plan cũ chỉ kiểm thử *"đặt thử 3 giờ"*, không kiểm thử thao tác đổi giờ.
- Phát hiện bằng cách nào: Kiểm tra độc lập cả 3 tiêu chí của spec cũ ở Bước 1 trước khi sửa spec/code, thử trực tiếp API `PATCH /api/bookings/1/reschedule` với khung giờ `08:00–12:00` và thấy trả về `200 OK` thay vì `400`.
- Đã xử lý và kiểm lại ra sao: Ghi lỗi này thành Task 3 bắt buộc trong `docs/plans/duration-limit.md` mới, sửa `PATCH /api/bookings/:id/reschedule` gọi `checkDuration(startTime, endTime, existing.roomName)`, rồi kiểm thử lại tình huống Phòng Sen đổi giờ `2 giờ 1 phút` -> bị từ chối `400` và lịch cũ `#1` giữ nguyên trong DB.

