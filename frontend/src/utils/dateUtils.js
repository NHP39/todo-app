export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: VN_TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  timeZone: VN_TIMEZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const vnPartsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: VN_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function getVnParts(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = vnPartsFormatter.formatToParts(date);
  const map = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
  };
}

export function formatDateVN(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dateFormatter.format(date);
}

export function formatDateTimeVN(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dateTimeFormatter.format(date);
}

/**
 * Format a UTC ISO date into YYYY-MM-DD in Asia/Ho_Chi_Minh timezone.
 */
export function toVnDateInput(value) {
  const parts = getVnParts(value);
  if (!parts) return '';
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * Format a UTC ISO date into HH:mm in Asia/Ho_Chi_Minh timezone.
 */
export function toVnTimeInput(value) {
  const parts = getVnParts(value);
  if (!parts) return '23:59';
  return `${parts.hour}:${parts.minute}`;
}

/**
 * Check if a deadline timestamp corresponds to end-of-day (23:59) in Vietnam time.
 */
export function isVnEndOfDay(value) {
  const parts = getVnParts(value);
  if (!parts) return true;
  return parts.hour === '23' && parts.minute === '59';
}

/**
 * Build deadline payload string from form date and optional time in Vietnam timezone.
 * - Date-only "YYYY-MM-DD" is preserved so Backend sets 23:59:59.999+07:00.
 * - With specific time, sends explicit +07:00 ISO string.
 */
export function buildDeadlinePayload(dateStr, includeTime, timeStr) {
  if (!dateStr) return '';
  if (!includeTime) {
    return dateStr;
  }
  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '23:59';
  return `${dateStr}T${safeTime}:00+07:00`;
}

/**
 * Compute overdue status dynamically (never relies on a DB field).
 */
export function isTaskOverdue(task) {
  if (!task || task.isCompleted) return false;
  if (!task.deadline) return false;
  const deadlineTime = new Date(task.deadline).getTime();
  if (Number.isNaN(deadlineTime)) return false;
  return deadlineTime < Date.now();
}

export function getTaskStatusKey(task) {
  if (task?.isCompleted) return 'completed';
  if (isTaskOverdue(task)) return 'overdue';
  return 'pending';
}

/**
 * Today's date string (YYYY-MM-DD) in Vietnam timezone.
 */
export function getTodayVnDateInput() {
  return toVnDateInput(new Date());
}

/**
 * Short Vietnamese countdown label for deadline.
 */
export function getDeadlineHint(task) {
  if (!task || !task.deadline || task.isCompleted) return null;
  const diffMs = new Date(task.deadline).getTime() - Date.now();
  const absHours = Math.round(Math.abs(diffMs) / (1000 * 60 * 60));
  const absDays = Math.ceil(Math.abs(diffMs) / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    if (absHours < 1) return 'Vừa quá hạn';
    if (absHours < 24) return `Quá hạn ${absHours} giờ`;
    return `Quá hạn ${absDays} ngày`;
  }

  if (absHours < 1) return 'Sắp đến hạn (< 1 giờ)';
  if (absHours <= 24) return `Còn ${absHours} giờ`;
  if (absDays <= 3) return `Còn ${absDays} ngày`;
  return null;
}

