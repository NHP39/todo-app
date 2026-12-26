import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '../utils/constants';
import { getTaskStatusKey } from '../utils/dateUtils';

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cfg.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function StatusBadge({ task }) {
  const statusKey = getTaskStatusKey(task);
  const cfg = STATUS_CONFIG[statusKey];
  const Icon =
    statusKey === 'completed'
      ? CheckCircle2
      : statusKey === 'overdue'
      ? AlertCircle
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cfg.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {cfg.label}
    </span>
  );
}

