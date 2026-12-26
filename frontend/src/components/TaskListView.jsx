import { Calendar, Check, Clock, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './Badges';
import {
  formatDateTimeVN,
  getDeadlineHint,
  isTaskOverdue,
} from '../utils/dateUtils';

export function TaskListView({
  tasks,
  onToggleStatus,
  onEdit,
  onDelete,
  pendingActionIds,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="w-12 py-3.5 pl-5 pr-2">
                <span className="sr-only">Hoàn thành</span>
              </th>
              <th className="py-3.5 px-3">Công việc</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Ngày tạo</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Hạn hoàn thành</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Ưu tiên</th>
              <th className="py-3.5 px-3 whitespace-nowrap">Trạng thái</th>
              <th className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const hint = getDeadlineHint(task);
              const busy = pendingActionIds?.has(task._id);

              return (
                <tr
                  key={task._id}
                  className={`group transition-colors ${
                    overdue
                      ? 'bg-rose-50/30 hover:bg-rose-50/60'
                      : task.isCompleted
                      ? 'bg-slate-50/30 hover:bg-slate-50'
                      : 'hover:bg-indigo-50/25'
                  }`}
                >
                  <td className="py-4 pl-5 pr-2 align-top">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onToggleStatus(task)}
                      aria-label={
                        task.isCompleted
                          ? `Chuyển "${task.title}" về chưa hoàn thành`
                          : `Đánh dấu "${task.title}" hoàn thành`
                      }
                      title={
                        task.isCompleted
                          ? 'Chuyển sang chưa hoàn thành'
                          : 'Đánh dấu hoàn thành'
                      }
                      className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition disabled:opacity-50 ${
                        task.isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                          : overdue
                          ? 'border-rose-400 bg-white text-transparent hover:border-emerald-500 hover:bg-emerald-50'
                          : 'border-slate-300 bg-white text-transparent hover:border-indigo-500 hover:bg-indigo-50'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>
                  </td>

                  <td className="max-w-sm py-4 px-3 align-top">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        task.isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {task.description}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs italic text-slate-400">Không có mô tả</p>
                    )}
                  </td>

                  <td className="py-4 px-3 align-top whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTimeVN(task.createdAt)}
                    </span>
                  </td>

                  <td className="py-4 px-3 align-top whitespace-nowrap">
                    <div className="space-y-0.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          overdue ? 'text-rose-600' : 'text-slate-700'
                        }`}
                      >
                        <Calendar
                          className={`h-3.5 w-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`}
                        />
                        {formatDateTimeVN(task.deadline)}
                      </span>
                      {hint && (
                        <p
                          className={`text-[11px] font-medium ${
                            overdue ? 'text-rose-600' : 'text-amber-700'
                          }`}
                        >
                          {hint}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-3 align-top whitespace-nowrap">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="py-4 px-3 align-top whitespace-nowrap">
                    <StatusBadge task={task} />
                  </td>

                  <td className="py-4 pl-3 pr-5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onEdit(task)}
                        title="Cập nhật công việc"
                        aria-label={`Sửa ${task.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDelete(task)}
                        title="Xóa công việc"
                        aria-label={`Xóa ${task.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {tasks.map((task) => {
          const overdue = isTaskOverdue(task);
          const hint = getDeadlineHint(task);
          const busy = pendingActionIds?.has(task._id);

          return (
            <div
              key={task._id}
              className={`p-4 ${overdue ? 'bg-rose-50/30' : ''}`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onToggleStatus(task)}
                  aria-label={
                    task.isCompleted ? 'Chuyển sang chưa hoàn thành' : 'Đánh dấu hoàn thành'
                  }
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition disabled:opacity-50 ${
                    task.isCompleted
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : overdue
                      ? 'border-rose-400 bg-white text-transparent'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold leading-snug ${
                      task.isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge task={task} />
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Tạo: {formatDateTimeVN(task.createdAt)}
                    </p>
                    <p
                      className={`flex items-center gap-1.5 font-medium ${
                        overdue ? 'text-rose-600' : 'text-slate-700'
                      }`}
                    >
                      <Calendar
                        className={`h-3.5 w-3.5 ${overdue ? 'text-rose-500' : 'text-slate-400'}`}
                      />
                      Hạn: {formatDateTimeVN(task.deadline)}
                      {hint && <span className="text-[11px]">({hint})</span>}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onEdit(task)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDelete(task)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

