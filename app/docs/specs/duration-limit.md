# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng, nhưng Phòng Mai thường dùng cho đào tạo nên cần khung thời gian dài hơn các phòng họp nhỏ.

## Phạm vi
- Làm:
  - Thời lượng tối thiểu của mỗi lịch là **15 phút** cho tất cả các phòng.
  - Thời lượng tối đa theo từng phòng, áp dụng cho cả **đặt mới** và **đổi giờ**:
    - **Phòng Mai**: tối đa **4 giờ** (240 phút).
    - **Các phòng còn lại** (Phòng Sen, Phòng Trúc): tối đa **2 giờ** (120 phút).
  - Các lịch đã đặt từ trước được **giữ nguyên**, không tự động hủy hoặc chỉnh sửa.
- Không làm:
  - Không làm hạn mức theo người.
  - Không chỉnh sửa hay hủy hàng loạt các lịch dài đã đặt từ trước.
  - Không làm màn quản trị cấu hình thời lượng theo phòng.

## Hành vi
- Khi **đặt mới** (`POST /api/bookings`):
  - Máy chủ kiểm tra phòng tồn tại trước; nếu `roomId` không hợp lệ thì từ chối (HTTP `400`).
  - Tính thời lượng từ `startTime` đến `endTime`.
  - Nếu `< 15 phút`: máy chủ từ chối (HTTP `400`) với thông báo `"Mỗi lịch cần dài ít nhất 15 phút"`.
  - Nếu vượt quá giới hạn tối đa của phòng (`> 240 phút` với Phòng Mai, `> 120 phút` với các phòng khác): máy chủ từ chối (HTTP `400`) với thông báo ghi rõ giới hạn của phòng (ví dụ: `"Phòng Mai cho phép đặt tối đa 4 giờ"` hoặc `"Phòng Sen chỉ cho phép đặt tối đa 2 giờ"`).
- Khi **đổi giờ** (`PATCH /api/bookings/:id/reschedule`):
  - Máy chủ lấy thông tin phòng của lịch đang sửa (`existing.room_id` và tên phòng) và kiểm tra thời lượng mới bằng đúng quy tắc theo phòng như khi đặt mới.
  - Nếu thời lượng mới không hợp lệ (`< 15 phút` hoặc vượt giới hạn tối đa của phòng): máy chủ từ chối (HTTP `400`), **lịch cũ được giữ nguyên** (không cập nhật `cancelled_at`, không tạo dòng mới).
- **Lịch đã đặt từ trước** (kể cả lịch dài quá 2 giờ được tạo trước khi sửa lỗi đổi giờ): được giữ nguyên dữ liệu và hiển thị bình thường; chỉ áp dụng giới hạn mới nếu người dùng chủ động đổi giờ lịch đó.

## Trường hợp biên
- **Đúng mốc biên hợp lệ**:
  - Mọi phòng đặt đúng **15 phút** (`09:00–09:15`): thành công.
  - Phòng Mai đặt/đổi giờ đúng **4 giờ** (`08:00–12:00`): thành công.
  - Phòng Sen / Phòng Trúc đặt/đổi giờ đúng **2 giờ** (`09:00–11:00`): thành công.
- **Vượt mốc biên 1 phút**:
  - Mọi phòng đặt/đổi giờ **14 phút** (`09:00–09:14`): bị từ chối.
  - Phòng Mai đặt/đổi giờ **4 giờ 1 phút** (`08:00–12:01`): bị từ chối.
  - Phòng Sen / Phòng Trúc đặt/đổi giờ **2 giờ 1 phút** (`09:00–11:01`): bị từ chối, lịch cũ giữ nguyên nếu đang đổi giờ.
- **Lịch dài đã đặt từ trước**: giữ nguyên không bị đụng vào; nếu đổi giờ lại thì khung giờ mới phải nằm trong giới hạn hiện tại của phòng đó.

## Tiêu chí nghiệm thu
1. **Phòng Mai – đặt mới 4 giờ** (`08:00–12:00`): thành công; **4 giờ 1 phút** (`08:00–12:01`): bị từ chối và báo rõ giới hạn 4 giờ.
2. **Phòng Sen / Phòng Trúc – đặt mới 2 giờ** (`09:00–11:00`): thành công; **2 giờ 1 phút** (`09:00–11:01`): bị từ chối và báo rõ giới hạn 2 giờ.
3. **Đặt mới 15 phút** (`09:00–09:15`): thành công; **14 phút** (`09:00–09:14`): bị từ chối.
4. **Phòng Sen – đổi giờ thành 2 giờ 1 phút** (`09:00–11:01`): bị từ chối (HTTP `400`), lịch cũ giữ nguyên.
5. **Phòng Mai – đổi giờ thành 4 giờ** (`08:00–12:00`): thành công; **4 giờ 1 phút** (`08:00–12:01`): bị từ chối, lịch cũ giữ nguyên.
6. **Lịch dài đã đặt từ trước** vẫn được giữ nguyên trong danh sách và cơ sở dữ liệu sau khi áp dụng thay đổi.
7. Build frontend (`npm run build`) không lỗi và giao diện hiển thị được thông báo lỗi từ máy chủ khi đặt mới hoặc đổi giờ vượt giới hạn.
