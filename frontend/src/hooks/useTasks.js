import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { extractErrorMessage } from '../services/api';
import { DEFAULT_STATS } from '../utils/constants';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [overviewTasks, setOverviewTasks] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [viewMode, setViewMode] = useState('kanban');

  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [healthStatus, setHealthStatus] = useState({ state: 'checking', database: 'unknown' });
  const [pendingActionIds, setPendingActionIds] = useState(() => new Set());

  const tasksReqRef = useRef(0);

  const checkApiHealth = useCallback(async () => {
    try {
      const res = await taskService.checkHealth();
      setHealthStatus({
        state: 'online',
        database: res?.data?.database || 'connected',
      });
    } catch {
      setHealthStatus({
        state: 'offline',
        database: 'disconnected',
      });
    }
  }, []);

  const fetchStats = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoadingStats(true);
    try {
      const res = await taskService.getStats();
      setStats(res?.data || DEFAULT_STATS);
      return res?.data;
    } catch (err) {
      if (!silent) {
        setError(extractErrorMessage(err));
      }
      return null;
    } finally {
      if (!silent) setLoadingStats(false);
    }
  }, []);

  const fetchTasks = useCallback(
    async ({ silent = false, targetFilter = filter, targetSearch = debouncedSearch, targetSort = sortBy } = {}) => {
      const reqId = ++tasksReqRef.current;
      if (!silent) setLoadingTasks(true);
      setError(null);

      try {
        const res = await taskService.getTasks({
          filter: targetFilter,
          search: targetSearch,
          sortBy: targetSort,
        });
        if (reqId !== tasksReqRef.current) return null;
        const list = Array.isArray(res?.data) ? res.data : [];
        setTasks(list);
        return list;
      } catch (err) {
        if (reqId !== tasksReqRef.current) return null;
        const msg = extractErrorMessage(err);
        setError(msg);
        return null;
      } finally {
        if (reqId === tasksReqRef.current && !silent) {
          setLoadingTasks(false);
        }
      }
    },
    [filter, debouncedSearch, sortBy]
  );

  // Fetch unfiltered tasks sorted by nearest deadline for Overview widgets
  const fetchOverviewTasks = useCallback(async () => {
    try {
      const res = await taskService.getTasks({
        filter: 'all',
        search: '',
        sortBy: 'deadline_asc',
      });
      setOverviewTasks(Array.isArray(res?.data) ? res.data : []);
    } catch {
      // Main error banner handles API unavailability
    }
  }, []);

  const refreshAll = useCallback(
    async ({ showToast = false } = {}) => {
      setIsRefreshing(true);
      setError(null);
      try {
        await Promise.all([
          fetchTasks({ silent: false }),
          fetchStats({ silent: false }),
          fetchOverviewTasks(),
          checkApiHealth(),
        ]);
        if (showToast) {
          toast.success('Đã đồng bộ dữ liệu mới nhất');
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [fetchTasks, fetchStats, fetchOverviewTasks, checkApiHealth]
  );

  // Initial load for stats, overview and API health
  useEffect(() => {
    fetchStats();
    fetchOverviewTasks();
    checkApiHealth();
  }, [fetchStats, fetchOverviewTasks, checkApiHealth]);

  // Refetch task list whenever filter, debounced search or sort changes
  useEffect(() => {
    fetchTasks({
      targetFilter: filter,
      targetSearch: debouncedSearch,
      targetSort: sortBy,
    });
  }, [filter, debouncedSearch, sortBy, fetchTasks]);

  const markIdBusy = (id, busy) => {
    setPendingActionIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const createTask = useCallback(
    async (payload) => {
      try {
        const res = await taskService.createTask(payload);
        toast.success(res?.message || 'Thêm công việc thành công');
        await Promise.all([
          fetchTasks({ silent: true }),
          fetchStats({ silent: true }),
          fetchOverviewTasks(),
        ]);
        return { ok: true, data: res?.data };
      } catch (err) {
        const msg = extractErrorMessage(err, 'Thêm công việc thất bại');
        toast.error(msg);
        return {
          ok: false,
          message: msg,
          fieldErrors: err?.response?.data?.errors || [],
        };
      }
    },
    [fetchTasks, fetchStats, fetchOverviewTasks]
  );

  const updateTask = useCallback(
    async (id, payload) => {
      markIdBusy(id, true);
      try {
        const res = await taskService.updateTask(id, payload);
        toast.success(res?.message || 'Cập nhật công việc thành công');
        await Promise.all([
          fetchTasks({ silent: true }),
          fetchStats({ silent: true }),
          fetchOverviewTasks(),
        ]);
        return { ok: true, data: res?.data };
      } catch (err) {
        const msg = extractErrorMessage(err, 'Cập nhật công việc thất bại');
        toast.error(msg);
        return {
          ok: false,
          message: msg,
          fieldErrors: err?.response?.data?.errors || [],
        };
      } finally {
        markIdBusy(id, false);
      }
    },
    [fetchTasks, fetchStats, fetchOverviewTasks]
  );

  const toggleTaskStatus = useCallback(
    async (task) => {
      if (!task?._id) return;
      const nextCompleted = !task.isCompleted;
      markIdBusy(task._id, true);
      try {
        const res = await taskService.updateTaskStatus(task._id, nextCompleted);
        toast.success(
          res?.message ||
            (nextCompleted
              ? 'Đã đánh dấu hoàn thành'
              : 'Đã chuyển về chưa hoàn thành')
        );
        await Promise.all([
          fetchTasks({ silent: true }),
          fetchStats({ silent: true }),
          fetchOverviewTasks(),
        ]);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Không thể cập nhật trạng thái công việc'));
      } finally {
        markIdBusy(task._id, false);
      }
    },
    [fetchTasks, fetchStats, fetchOverviewTasks]
  );

  const deleteTask = useCallback(
    async (id) => {
      markIdBusy(id, true);
      try {
        const res = await taskService.deleteTask(id);
        toast.success(res?.message || 'Xóa công việc thành công');
        await Promise.all([
          fetchTasks({ silent: true }),
          fetchStats({ silent: true }),
          fetchOverviewTasks(),
        ]);
        return { ok: true };
      } catch (err) {
        const msg = extractErrorMessage(err, 'Xóa công việc thất bại');
        toast.error(msg);
        return { ok: false, message: msg };
      } finally {
        markIdBusy(id, false);
      }
    },
    [fetchTasks, fetchStats, fetchOverviewTasks]
  );

  const clearSearchAndFilters = useCallback(() => {
    setFilter('all');
    setSearchInput('');
    setSortBy('createdAt_desc');
  }, []);

  return {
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
  };
}

