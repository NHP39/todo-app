import { AlertTriangle, Inbox, Plus, RefreshCw, RotateCcw } from 'lucide-react';

export function TaskListSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
        <div className="skeleton h-4 w-48 rounded-md" />
      </div>
      <div className="divide-y divide-slate-100">
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex items-center gap-4 px-5 py-4">
            <div className="skeleton h-5 w-5 rounded-md shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-2/5 rounded-md" />
              <div className="skeleton h-3 w-3/5 rounded-md" />
            </div>
            <div className="skeleton h-6 w-20 rounded-full hidden md:block" />
            <div className="skeleton h-6 w-24 rounded-full hidden sm:block" />
            <div className="skeleton h-8 w-16 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TaskKanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {[1, 2, 3].map((col) => (
        <div
          key={col}
          className="rounded-2xl border border-slate-200/80 bg-slate-100/60 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="skeleton h-5 w-32 rounded-md" />
            <div className="skeleton h-5 w-7 rounded-full" />
          </div>
          {[1, 2].map((card) => (
            <div
              key={card}
              className="rounded-xl border border-slate-200/70 bg-white p-4 space-y-3"
            >
              <div className="skeleton h-4 w-3/4 rounded-md" />
              <div className="skeleton h-3 w-full rounded-md" />
              <div className="flex items-center justify-between pt-2">
                <div className="skeleton h-5 w-16 rounded-full" />
                <div className="skeleton h-4 w-24 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function EmptyTasksState({ hasActiveFilter, onResetFilter, onCreateTask }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
        <Inbox className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">
        {hasActiveFilter ? 'Không tìm thấy công việc phù hợp' : 'Chưa có công việc nào'}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">
        {hasActiveFilter
          ? 'Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm để xem các công việc khác.'
          : 'Bắt đầu bằng cách tạo công việc đầu tiên để theo dõi tiến độ và hạn hoàn thành của bạn.'}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Xóa bộ lọc
          </button>
        )}
        <button
          type="button"
          onClick={onCreateTask}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Thêm công việc
        </button>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-rose-900">
        Không thể tải dữ liệu từ máy chủ
      </h3>
      <p className="mt-1.5 max-w-lg text-sm text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
      >
        <RefreshCw className="h-4 w-4" />
        Thử kết nối lại
      </button>
    </div>
  );
}

