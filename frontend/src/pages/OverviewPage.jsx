import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { StatCards } from '../components/StatCards';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ErrorState } from '../components/StateViews';
import { PRIORITY_CONFIG } from '../utils/constants';
import {
  formatDateTimeVN,
  getDeadlineHint,
  isTaskOverdue,
} from '../utils/dateUtils';

export function OverviewPage({
  stats,
  overviewTasks,
  loadingStats,
  error,
  onRetry,
  onGoToTasksWithFilter,
  onOpenCreate,
  onToggleStatus,
  onEdit,
}) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const overdueList = overviewTasks
    .filter((t) => !t.isCompleted && isTaskOverdue(t))
    .slice(0, 5);

  const upcomingList = overviewTasks
    .filter((t) => !t.isCompleted && !isTaskOverdue(t))
    .slice(0, 5);

  const priorityItems = ['High', 'Medium', 'Low'].map((key) => {
    const count = stats.byPriority?.[key] ?? 0;
    const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
    return { key, count, pct, cfg: PRIORITY_CONFIG[key] };
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tổng quan công việc
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi nhanh tiến độ hoàn thành, phân bổ ưu tiên và các hạn chót quan trọng.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onGoToTasksWithFilter('all')}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 sm:self-auto"
        >
          Mở danh sách công việc
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={onRetry} />}

      {/* 4 KPI Stat Cards */}
      <StatCards
        stats={stats}
        loading={loadingStats}
        activeFilter="all"
        onSelectFilter={(filterKey) => onGoToTasksWithFilter(filterKey)}
      />

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Completion Progress */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Tiến độ hoàn thành</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Tính trên tổng số {stats.total} công việc thực tế trong MongoDB
              </p>
            </div>
            <span className="text-2xl font-extrabold text-indigo-600">
              {completionRate}%
            </span>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50/70 px-2 py-2.5">
              <p className="text-lg font-bold text-emerald-700">{stats.completed}</p>
              <p className="text-[11px] font-medium text-emerald-800/80">Hoàn thành</p>
            </div>
            <div className="rounded-xl bg-blue-50/70 px-2 py-2.5">
              <p className="text-lg font-bold text-blue-700">
                {stats.inProgressOnTime ?? Math.max(0, stats.pending - stats.overdue)}
              </p>
              <p className="text-[11px] font-medium text-blue-800/80">Trong hạn</p>
            </div>
            <div className="rounded-xl bg-rose-50/70 px-2 py-2.5">
              <p className="text-lg font-bold text-rose-700">{stats.overdue}</p>
              <p className="text-[11px] font-medium text-rose-800/80">Quá hạn</p>
            </div>
          </div>
        </section>

        {/* Priority Breakdown */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Phân bổ mức độ ưu tiên</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Nhấp vào Ưu tiên cao để lọc nhanh các công việc trọng tâm
              </p>
            </div>
            <button
              type="button"
              onClick={() => onGoToTasksWithFilter('high')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Xem ưu tiên cao
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {priorityItems.map(({ key, count, pct, cfg }) => (
              <div key={key}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-700">
                    <span className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass}`} />
                    {cfg.label} ({key})
                  </span>
                  <span className="font-bold text-slate-900">
                    {count} <span className="font-medium text-slate-400">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${cfg.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Overdue & Upcoming Lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Overdue Tasks */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              Cần xử lý gấp (Quá hạn)
            </h2>
            {stats.overdue > 0 && (
              <button
                type="button"
                onClick={() => onGoToTasksWithFilter('overdue')}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800"
              >
                Xem tất cả ({stats.overdue})
              </button>
            )}
          </div>

          {overdueList.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-10 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-sm font-semibold text-emerald-800">
                Không có công việc quá hạn
              </p>
              <p className="mt-0.5 text-xs text-emerald-700/80">
                Tất cả công việc đang được kiểm soát tốt.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {overdueList.map((task) => (
                <div
                  key={task._id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(task)}
                      title="Đánh dấu hoàn thành"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-rose-400 bg-white text-transparent hover:border-emerald-500 hover:bg-emerald-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      className="min-w-0 text-left group"
                    >
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                        {task.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                        <Calendar className="h-3 w-3" />
                        {formatDateTimeVN(task.deadline)} • {getDeadlineHint(task)}
                      </p>
                    </button>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming Deadlines */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-indigo-500" />
              Sắp đến hạn
            </h2>
            <button
              type="button"
              onClick={() => onGoToTasksWithFilter('pending')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Xem chưa hoàn thành
            </button>
          </div>

          {upcomingList.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <Calendar className="h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                Chưa có công việc sắp đến hạn
              </p>
              <button
                type="button"
                onClick={onOpenCreate}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm công việc
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingList.map((task) => (
                <div
                  key={task._id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(task)}
                      title="Đánh dấu hoàn thành"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-transparent hover:border-indigo-500 hover:bg-indigo-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      className="min-w-0 text-left group"
                    >
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                        {task.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {formatDateTimeVN(task.deadline)}
                      </p>
                    </button>
                  </div>
                  <StatusBadge task={task} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

