import { ArrowUpDown, Columns3, List, RefreshCw } from 'lucide-react';
import { FILTER_OPTIONS, SORT_OPTIONS } from '../utils/constants';

export function FilterBar({
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  stats,
  onRefresh,
  isRefreshing,
}) {
  const getCountForFilter = (key) => {
    if (!stats) return null;
    switch (key) {
      case 'all':
        return stats.total;
      case 'completed':
        return stats.completed;
      case 'pending':
        return stats.pending;
      case 'high':
        return stats.byPriority?.High ?? 0;
      case 'overdue':
        return stats.overdue;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      {/* 5 required filter pills */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Bộ lọc công việc">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.key;
          const count = getCountForFilter(opt.key);
          return (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(opt.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? opt.key === 'overdue'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{opt.label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : opt.key === 'overdue' && count > 0
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right controls: Sort, View switcher, Refresh */}
      <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
        <div className="relative flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-500" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sắp xếp công việc"
            className="h-9 rounded-xl border border-slate-300 bg-white pl-8 pr-8 text-xs font-medium text-slate-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="text-slate-900 bg-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* View Toggle */}
        <div
          className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
          role="group"
          aria-label="Chế độ hiển thị"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('kanban')}
            title="Chế độ Kanban"
            aria-pressed={viewMode === 'kanban'}
            className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
              viewMode === 'kanban'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Columns3 className="h-4 w-4" />
            <span className="hidden sm:inline">Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            title="Chế độ danh sách"
            aria-pressed={viewMode === 'list'}
            className={`inline-flex h-full items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="h-4 w-4" />
            <span className="hidden sm:inline">Danh sách</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Tải lại dữ liệu"
          aria-label="Tải lại dữ liệu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
        </button>
      </div>
    </div>
  );
}

