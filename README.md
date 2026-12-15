# CNTT2_AIDD_Session07_Ex09 — S07 Bài 09: Yêu cầu đổi giữa chừng

Thư mục nộp bài **Session 07 - Bài 09** (thứ tự: kiểm bản hiện tại → sửa spec → lập lại plan → sửa code → kiểm theo spec mới).

## Cấu trúc thư mục
- [`bao-cao-ket-qua.md`](bao-cao-ket-qua.md): Báo cáo chi tiết 4 bước và bảng kết quả tự thử theo spec mới.
- [`ai-log.md`](ai-log.md): Nhật ký giao việc theo mẫu `templates/ai-log.md`.
- [`app/`](app/): Ứng dụng đặt phòng đã cập nhật:
  - [`app/docs/specs/duration-limit.md`](app/docs/specs/duration-limit.md): Spec mới (Phòng Mai tối đa 4 giờ, các phòng khác 2 giờ, tối thiểu 15 phút; giữ nguyên lịch dài đã đặt trước).
  - [`app/docs/plans/duration-limit.md`](app/docs/plans/duration-limit.md): Plan mới gồm cả Task sửa lỗi `reschedule` ở Bước 1.
  - [`app/server/duration.js`](app/server/duration.js), [`app/server/index.js`](app/server/index.js): Mã nguồn đã cập nhật.
- [`evidence/`](evidence/): Thư mục lưu ảnh minh chứng.
