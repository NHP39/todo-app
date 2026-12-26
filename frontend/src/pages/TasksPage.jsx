import { StatCards } from '../components/StatCards';
import { FilterBar } from '../components/FilterBar';
import { TaskListView } from '../components/TaskListView';
import { TaskKanbanView } from '../components/TaskKanbanView';
import {
  EmptyTasksState,
  ErrorState,
  TaskKanbanSkeleton,
  TaskListSkeleton,
} from '../components/StateViews';

export function TasksPage({
  tasks,
  stats,
  filter,
  onFilterChange,
  searchTerm,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  loadingTasks,
  loadingStats,
  isRefreshing,
  error,
  pendingActionIds,
  onRefresh,
  onResetFilters,
  onOpenCreate,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const hasActiveFilter = filter !== 'all' || Boolean(searchTerm.trim());

  return (
    <div className="space-y-5">
      {/* Page Heading */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Quản lý công việc
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Theo dõi, lọc, tìm kiếm và cập nhật trạng thái công việc theo thời gian thực.
          </p>
        </div>
        {!loadingTasks && !error && (
          <p className="text-xs font-semibold text-slate-500">
            Đang hiển thị <span className="text-slate-900">{tasks.length}</span> công việc
            {searchTerm.trim() ? ` cho “${searchTerm.trim()}”` : ''}
          </p>
        )}
      </div>

      {/* 4 Statistic Cards (always real DB stats, unaffected by list filter) */}
      <StatCards
        stats={stats}
        loading={loadingStats}
        activeFilter={filter}
        onSelectFilter={onFilterChange}
      />

      {/* Filters, Sort & View Switcher */}
      <FilterBar
        filter={filter}
        onFilterChange={onFilterChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        stats={stats}
        onRefresh={() => onRefresh({ showToast: true })}
        isRefreshing={isRefreshing}
      />

      {/* Task Content Area */}
      {error ? (
        <ErrorState message={error} onRetry={() => onRefresh({ showToast: false })} />
      ) : loadingTasks ? (
        viewMode === 'kanban' ? (
          <TaskKanbanSkeleton />
        ) : (
          <TaskListSkeleton />
        )
      ) : tasks.length === 0 ? (
        <EmptyTasksState
          hasActiveFilter={hasActiveFilter}
          onResetFilter={onResetFilters}
          onCreateTask={onOpenCreate}
        />
      ) : viewMode === 'kanban' ? (
        <TaskKanbanView
          tasks={tasks}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
          pendingActionIds={pendingActionIds}
        />
      ) : (
        <TaskListView
          tasks={tasks}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
          pendingActionIds={pendingActionIds}
        />
      )}
    </div>
  );
}

