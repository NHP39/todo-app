import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { DashboardLayout } from './layouts/DashboardLayout';
import { OverviewPage } from './pages/OverviewPage';
import { TasksPage } from './pages/TasksPage';
import { TaskFormModal } from './components/TaskFormModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { useTasks } from './hooks/useTasks';

export default function App() {
  const [activeNav, setActiveNav] = useState('tasks');
  const [formModal, setFormModal] = useState({
    isOpen: false,
    mode: 'create',
    task: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    tasks,
    overviewTasks,
    stats,
    filter,
    setFilter,
    searchInput,
    setSearchInput,
    debouncedSearch,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    loadingTasks,
    loadingStats,
    isRefreshing,
    error,
    healthStatus,
    pendingActionIds,
    refreshAll,
    createTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    clearSearchAndFilters,
  } = useTasks();

  const openCreateModal = () => {
    setFormModal({ isOpen: true, mode: 'create', task: null });
  };

  const openEditModal = (task) => {
    setFormModal({ isOpen: true, mode: 'edit', task });
  };

  const closeFormModal = () => {
    setFormModal({ isOpen: false, mode: 'create', task: null });
  };

  const handleFormSubmit = async (payload) => {
    if (formModal.mode === 'edit' && formModal.task?._id) {
      return updateTask(formModal.task._id, payload);
    }
    return createTask(payload);
  };

  const handleGoToTasksWithFilter = (targetFilter) => {
    setFilter(targetFilter);
    setActiveNav('tasks');
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            borderRadius: '12px',
            background: '#0f172a',
            color: '#f8fafc',
            fontSize: '13px',
            fontWeight: 500,
            padding: '10px 14px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#ffffff' },
          },
          error: {
            iconTheme: { primary: '#f43f5e', secondary: '#ffffff' },
          },
        }}
      />

      <DashboardLayout
        activeNav={activeNav}
        onNavigate={setActiveNav}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onOpenCreate={openCreateModal}
        pendingCount={stats.pending}
        healthStatus={healthStatus}
      >
        {activeNav === 'overview' ? (
          <OverviewPage
            stats={stats}
            overviewTasks={overviewTasks}
            loadingStats={loadingStats}
            error={error}
            onRetry={() => refreshAll({ showToast: false })}
            onGoToTasksWithFilter={handleGoToTasksWithFilter}
            onOpenCreate={openCreateModal}
            onToggleStatus={toggleTaskStatus}
            onEdit={openEditModal}
          />
        ) : (
          <TasksPage
            tasks={tasks}
            stats={stats}
            filter={filter}
            onFilterChange={setFilter}
            searchTerm={debouncedSearch}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            loadingTasks={loadingTasks}
            loadingStats={loadingStats}
            isRefreshing={isRefreshing}
            error={error}
            pendingActionIds={pendingActionIds}
            onRefresh={refreshAll}
            onResetFilters={clearSearchAndFilters}
            onOpenCreate={openCreateModal}
            onToggleStatus={toggleTaskStatus}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
          />
        )}
      </DashboardLayout>

      <TaskFormModal
        isOpen={formModal.isOpen}
        mode={formModal.mode}
        task={formModal.task}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        task={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteTask}
      />
    </>
  );
}

