export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const FILTER_OPTIONS = [
  { key: 'all', label: 'Tất cả công việc', shortLabel: 'Tất cả' },
  { key: 'completed', label: 'Đã hoàn thành', shortLabel: 'Hoàn thành' },
  { key: 'pending', label: 'Chưa hoàn thành', shortLabel: 'Chưa hoàn thành' },
  { key: 'high', label: 'Ưu tiên cao', shortLabel: 'Ưu tiên cao' },
  { key: 'overdue', label: 'Quá hạn', shortLabel: 'Quá hạn' },
];

export const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'Ngày tạo: Mới nhất' },
  { value: 'createdAt_asc', label: 'Ngày tạo: Cũ nhất' },
  { value: 'deadline_asc', label: 'Hạn hoàn thành: Gần nhất' },
  { value: 'deadline_desc', label: 'Hạn hoàn thành: Xa nhất' },
  { value: 'priority_desc', label: 'Ưu tiên: Cao → Thấp' },
  { value: 'priority_asc', label: 'Ưu tiên: Thấp → Cao' },
];

export const PRIORITY_CONFIG = {
  Low: {
    label: 'Thấp',
    value: 'Low',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
  },
  Medium: {
    label: 'Trung bình',
    value: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
  },
  High: {
    label: 'Cao',
    value: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
  },
};

export const STATUS_CONFIG = {
  completed: {
    label: 'Hoàn thành',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
  },
  pending: {
    label: 'Chưa hoàn thành',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dotClass: 'bg-blue-500',
  },
  overdue: {
    label: 'Quá hạn',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/25',
    dotClass: 'bg-rose-500',
  },
};

export const DEFAULT_STATS = {
  total: 0,
  completed: 0,
  pending: 0,
  overdue: 0,
  inProgressOnTime: 0,
  byPriority: {
    Low: 0,
    Medium: 0,
    High: 0,
  },
};

