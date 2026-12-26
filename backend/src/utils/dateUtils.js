const VIETNAM_OFFSET = '+07:00';
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_DATETIME_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/;

/**
 * Check if calendar date components form a valid real date (e.g. rejects 2026-02-31).
 */
function isValidCalendarDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/**
 * Parse deadline input into a JavaScript Date (stored in UTC inside MongoDB).
 * - If date-only "YYYY-MM-DD", sets end of day in Asia/Ho_Chi_Minh (23:59:59.999+07:00).
 * - If local datetime without timezone "YYYY-MM-DDTHH:mm", interprets as Asia/Ho_Chi_Minh (+07:00).
 * - If full ISO string with timezone or Date instance, parses directly.
 * Returns null when input is invalid.
 */
function parseDeadline(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (DATE_ONLY_REGEX.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number);
    if (!isValidCalendarDate(year, month, day)) return null;
    const parsed = new Date(`${trimmed}T23:59:59.999${VIETNAM_OFFSET}`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (LOCAL_DATETIME_REGEX.test(trimmed)) {
    const [datePart] = trimmed.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    if (!isValidCalendarDate(year, month, day)) return null;
    const hasSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(trimmed);
    const normalized = hasSeconds
      ? `${trimmed}${VIETNAM_OFFSET}`
      : `${trimmed}:59.999${VIETNAM_OFFSET}`;
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Determine whether a task is overdue dynamically (never stored in DB).
 */
function isTaskOverdue(task, now = new Date()) {
  if (!task || task.isCompleted === true) return false;
  if (!task.deadline) return false;
  const deadlineTime =
    task.deadline instanceof Date
      ? task.deadline.getTime()
      : new Date(task.deadline).getTime();
  if (Number.isNaN(deadlineTime)) return false;
  return deadlineTime < now.getTime();
}

/**
 * Escape special characters for safe MongoDB RegExp search.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  VIETNAM_OFFSET,
  parseDeadline,
  isTaskOverdue,
  escapeRegex,
};

