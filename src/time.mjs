const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** @param {number} totalMinutes */
export function formatTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/** @param {string} value @param {'clock' | 'duration'} kind */
export function parseTime(value, kind) {
  const parts = /^(\d{1,2}):?(\d{2})$/.exec(value.trim());
  if (!parts) return null;

  const hours = Number(parts[1]);
  const minutes = Number(parts[2]);
  if (minutes >= MINUTES_PER_HOUR || (kind === 'clock' && hours >= 24)) return null;

  return hours * MINUTES_PER_HOUR + minutes;
}

/**
 * @param {number} referenceTime
 * @param {number} work
 * @param {number} breakTime
 * @param {'departure' | 'arrival'} resultType
 */
export function calculateShift(referenceTime, work, breakTime, resultType = 'departure') {
  const duration = work + breakTime;
  const result = referenceTime + (resultType === 'departure' ? duration : -duration);
  const dayOffset = Math.floor(result / MINUTES_PER_DAY);

  return {
    time: result - dayOffset * MINUTES_PER_DAY,
    dayOffset,
    duration,
  };
}
