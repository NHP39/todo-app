import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
} from 'lucide-react';

export function StatCards({ stats, loading, activeFilter, onSelectFilter }) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards = [
    {
      key: 'all',
      label: 'Tổng số công việc',
      value: stats.total,
      subtext: 'Tất cả trong hệ thống',
      icon: ClipboardList,
      iconWrap: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-300',
      valueClass: 'text-slate-900',
    },
    {
      key: 'completed',
      label: 'Đã hoàn thành',
      value: stats.completed,
      subtext: `Tỷ lệ hoàn thành ${completionRate}%`,
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-300',
      valueClass: 'text-emerald-700',
    },
    {
      key: 'pending',
      label: 'Chưa hoàn thành',
      value: stats.pending,
      subtext: 'Bao gồm công việc quá hạn',
      icon: Clock,
      iconWrap: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
      activeRing: 'ring-2 ring-blue-500 border-blue-300',
      valueClass: 'text-blue-700',
    },
    {
      key: 'overdue',
      label: 'Quá hạn',
      value: stats.overdue,
      subtext: stats.overdue > 0 ? 'Cần ưu tiên xử lý ngay' : 'Không có việc quá hạn',
      icon: AlertTriangle,
      iconWrap:
        stats.overdue > 0
          ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
          : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200',
      activeRing: 'ring-2 ring-rose-500 border-rose-300',
      valueClass: stats.overdue > 0 ? 'text-rose-600' : 'text-slate-900',
      highlightBorder: stats.overdue > 0 ? 'border-rose-200/80' : 'border-slate-200/80',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2.5 flex-1">
                <div className="skeleton h-3.5 w-28 rounded-md" />
                <div className="skeleton h-8 w-16 rounded-md" />
                <div className="skeleton h-3 w-36 rounded-md" />
              </div>
              <div className="skeleton h-11 w-11 rounded-xl shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.key && card.key !== 'all';
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter?.(card.key)}
            className={`group rounded-2xl border bg-white p-5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
              isActive
                ? card.activeRing
                : card.highlightBorder || 'border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className={`mt-2 text-3xl font-bold tracking-tight ${card.valueClass}`}>
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-500 truncate">
                  {card.subtext}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${card.iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

