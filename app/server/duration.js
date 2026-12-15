export const MIN_MINUTES = 15;
export const DEFAULT_MAX_MINUTES = 120;
export const TRAINING_ROOM_NAME = 'Phòng Mai';
export const TRAINING_ROOM_MAX_MINUTES = 240;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Return the maximum booking duration in minutes allowed for a room. */
export function getMaxMinutes(roomName) {
  return roomName === TRAINING_ROOM_NAME ? TRAINING_ROOM_MAX_MINUTES : DEFAULT_MAX_MINUTES;
}

/** Validate booking duration against minimum and room-specific maximum limits. */
export function checkDuration(startTime, endTime, roomName) {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  const maxMinutes = getMaxMinutes(roomName);
  if (length > maxMinutes) {
    const maxHours = maxMinutes / 60;
    return roomName
      ? `${roomName} cho phép đặt tối đa ${maxHours} giờ`
      : `Mỗi lịch dài tối đa ${maxHours} giờ`;
  }
  return null;
}
