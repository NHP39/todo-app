import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { PriorityBadge } from './Badges';
import {
  formatDateTimeVN,
  getDeadlineHint,
  isTaskOverdue,
} from '../utils/dateUtils';

function KanbanCard({ task, columnKey, onToggleStatus, onEdit, onDelete, busy }) {
  const hint = getDeadlineHint(task);
  const isOverdue = columnKey === 'overdue';
  const isCompleted = columnKey === 'completed';

  return (
    <article
      className={`group rounded-xl border bg-white p-4 shadow-xs transition-all duration-150 hover:shadow-md ${
        isOverdue
          ? 'border-rose-200 hover:border-rose-300'
          : isCompleted
          ? 'border-emerald-200/80 hover:border-emerald-300'
          : 'border-slate-200/90 hover:border-indigo-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <div className="flex items-center gap-0.5 opacity-90 sm:opacity-75 sm:group-hover:opacity-100 transition">
          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit(task)}
            title="Cập nhật công việc"
            aria-label={`Sửa ${task.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(task)}
            title="Xóa công việc"
            aria-label={`Xóa ${task.title}`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <h4
        className={`mt-3 text-sm font-semibold leading-snug ${
          isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
        }`}
      >
        {task.title}
      </h4>

      {task.description ? (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {task.description}
        </p>
      ) : (
        <p className="mt-1.5 text-xs italic text-slate-400">Không có mô tả</p>
      )}

      <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
        <div
          className={`flex items-center justify-between gap-2 ${
            isOverdue ? 'text-rose-600 font-semibold' : 'text-slate-600'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <Calendar
              className={`h-3.5 w-3.5 shrink-0 ${
                isOverdue ? 'text-rose-500' : 'text-slate-400'
              }`}
            />
            {formatDateTimeVN(task.deadline)}
          </span>
          {hint && (
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                isOverdue
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {hint}
            </span>
          )}
        </div>
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Clock className="h-3 w-3 shrink-0" />
          Tạo: {formatDateTimeVN(task.createdAt)}
        </p>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => onToggleStatus(task)}
        className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
          isCompleted
            ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200'
            : isOverdue
            ? 'bg-rose-600 text-white hover:bg-emerald-600'
            : 'bg-indigo-50 text-indigo-700 hover:bg-emerald-600 hover:text-white'
        }`}
      >
        {isCompleted ? (
          <>
            <RotateCcw className="h-3.5 w-3.5" />
            Mở lại công việc
          </>
        ) : (
          <>
            <Check className="h-3.5 w-3.5" />
            Đánh dấu hoàn thành
          </>
        )}
      </button>
    </article>
  );
}

export function TaskKanbanView({
  tasks,
  onToggleStatus,
  onEdit,
  onDelete,
  pendingActionIds,
}) {
  // Strictly partition into 3 mutually exclusive buckets:
  // Overdue tasks NEVER appear in the "Chưa hoàn thành" column.
  const pendingTasks = [];
  const completedTasks = [];
  const overdueTasks = [];

  for (const task of tasks) {
    if (task.isCompleted) {
      completedTasks.push(task);
    } else if (isTaskOverdue(task)) {
      overdueTasks.push(task);
    } else {
      pendingTasks.push(task);
    }
  }

  const columns = [
    {
      key: 'pending',
      title: 'Chưa hoàn thành',
      subtitle: 'Còn trong thời hạn',
      tasks: pendingTasks,
      icon: Clock,
      headerBorder: 'border-t-blue-500',
      badgeClass: 'bg-blue-100 text-blue-700',
      iconClass: 'text-blue-600',
      bgClass: 'bg-slate-100/75',
      emptyText: 'Không có công việc chưa hoàn thành đúng hạn',
    },
    {
      key: 'completed',
      title: 'Đã hoàn thành',
      subtitle: 'Đã xong và đồng bộ DB',
      tasks: completedTasks,
      icon: CheckCircle2,
      headerBorder: 'border-t-emerald-500',
      badgeClass: 'bg-emerald-100 text-emerald-700',
      iconClass: 'text-emerald-600',
      bgClass: 'bg-slate-100/75',
      emptyText: 'Chưa có công việc nào được hoàn thành',
    },
    {
      key: 'overdue',
      title: 'Quá hạn',
      subtitle: 'Cần ưu tiên xử lý',
      tasks: overdueTasks,
      icon: AlertCircle,
      headerBorder: 'border-t-rose-500',
      badgeClass: 'bg-rose-100 text-rose-700',
      iconClass: 'text-rose-600',
      bgClass: 'bg-rose-50/45',
      emptyText: 'Tuyệt vời! Không có công việc quá hạn',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
      {columns.map((col) => {
        const Icon = col.icon;
        return (
          <section
            key={col.key}
            className={`rounded-2xl border border-slate-200/80 border-t-4 ${col.headerBorder} ${col.bgClass} p-3.5`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2 min-w-0">
                <Icon className={`h-4 w-4 shrink-0 ${col.iconClass}`} />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {col.title}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500 truncate">
                    {col.subtitle}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold ${col.badgeClass}`}
              >
                {col.tasks.length}
              </span>
            </div>

            <div className="space-y-3">
              {col.tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300/80 bg-white/60 px-4 py-8 text-center text-xs font-medium text-slate-500">
                  {col.emptyText}
                </div>
              ) : (
                col.tasks.map((task) => (
                  <KanbanCard
                    key={task._id}
                    task={task}
                    columnKey={col.key}
                    onToggleStatus={onToggleStatus}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    busy={pendingActionIds?.has(task._id)}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

