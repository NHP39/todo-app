const { Task } = require('../models/Task');
const { AppError } = require('../middlewares/errorHandler');
const { escapeRegex, isTaskOverdue } = require('../utils/dateUtils');

const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

function buildFilterQuery(filter, search, now = new Date()) {
  const query = {};

  switch (filter) {
    case 'completed':
      query.isCompleted = true;
      break;
    case 'pending':
      // Includes overdue incomplete tasks to stay consistent with statistics
      query.isCompleted = false;
      break;
    case 'high':
      query.priority = 'High';
      break;
    case 'overdue':
      query.isCompleted = false;
      query.deadline = { $lt: now };
      break;
    case 'all':
    default:
      break;
  }

  if (search) {
    query.title = { $regex: escapeRegex(search), $options: 'i' };
  }

  return query;
}

function buildSortSpec(sortBy) {
  switch (sortBy) {
    case 'createdAt_asc':
      return { createdAt: 1 };
    case 'deadline_asc':
      return { deadline: 1, createdAt: -1 };
    case 'deadline_desc':
      return { deadline: -1, createdAt: -1 };
    case 'priority_desc':
    case 'priority_asc':
      // Priority requires custom weight ordering rather than alphabetical string order
      return null;
    case 'createdAt_desc':
    default:
      return { createdAt: -1 };
  }
}

function serializeTask(taskDoc, now = new Date()) {
  const obj = typeof taskDoc.toObject === 'function' ? taskDoc.toObject() : { ...taskDoc };
  delete obj.id;
  obj.isOverdue = isTaskOverdue(obj, now);
  return obj;
}

function sortTasksByPriority(tasks, direction = 'desc') {
  const factor = direction === 'asc' ? 1 : -1;
  return [...tasks].sort((a, b) => {
    const diff = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
    if (diff !== 0) return diff * factor;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}

function createTaskService(TaskModel = Task) {
  return {
    async listTasks({ filter = 'all', search = '', sortBy = 'createdAt_desc' } = {}) {
      const now = new Date();
      const mongoQuery = buildFilterQuery(filter, search, now);
      const sortSpec = buildSortSpec(sortBy);

      let docs;
      if (sortSpec) {
        docs = await TaskModel.find(mongoQuery).sort(sortSpec);
      } else {
        docs = await TaskModel.find(mongoQuery).sort({ deadline: 1, createdAt: -1 });
      }

      let tasks = docs.map((doc) => serializeTask(doc, now));

      if (sortBy === 'priority_desc') {
        tasks = sortTasksByPriority(tasks, 'desc');
      } else if (sortBy === 'priority_asc') {
        tasks = sortTasksByPriority(tasks, 'asc');
      }

      return tasks;
    },

    async getStats() {
      const now = new Date();

      const [result] = await TaskModel.aggregate([
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  completed: {
                    $sum: { $cond: [{ $eq: ['$isCompleted', true] }, 1, 0] },
                  },
                  pending: {
                    $sum: { $cond: [{ $eq: ['$isCompleted', false] }, 1, 0] },
                  },
                  overdue: {
                    $sum: {
                      $cond: [
                        {
                          $and: [
                            { $eq: ['$isCompleted', false] },
                            { $lt: ['$deadline', now] },
                          ],
                        },
                        1,
                        0,
                      ],
                    },
                  },
                },
              },
            ],
            priorities: [
              {
                $group: {
                  _id: '$priority',
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ]);

      const totals = result?.totals?.[0] || {
        total: 0,
        completed: 0,
        pending: 0,
        overdue: 0,
      };

      const priorityBreakdown = { Low: 0, Medium: 0, High: 0 };
      for (const item of result?.priorities || []) {
        if (Object.prototype.hasOwnProperty.call(priorityBreakdown, item._id)) {
          priorityBreakdown[item._id] = item.count;
        }
      }

      return {
        total: totals.total,
        completed: totals.completed,
        pending: totals.pending,
        overdue: totals.overdue,
        inProgressOnTime: Math.max(0, totals.pending - totals.overdue),
        byPriority: priorityBreakdown,
      };
    },

    async getTaskById(id) {
      const task = await TaskModel.findById(id);
      if (!task) {
        throw new AppError('Không tìm thấy công việc', 404);
      }
      return serializeTask(task);
    },

    async createTask(payload) {
      const task = await TaskModel.create({
        title: payload.title,
        description: payload.description ?? '',
        deadline: payload.deadline,
        priority: payload.priority ?? 'Medium',
        isCompleted: false,
      });
      return serializeTask(task);
    },

    async updateTask(id, payload) {
      // Only allow updating whitelisted fields; createdAt is never modified
      const allowedUpdates = {};
      if (Object.prototype.hasOwnProperty.call(payload, 'title')) {
        allowedUpdates.title = payload.title;
      }
      if (Object.prototype.hasOwnProperty.call(payload, 'description')) {
        allowedUpdates.description = payload.description;
      }
      if (Object.prototype.hasOwnProperty.call(payload, 'deadline')) {
        allowedUpdates.deadline = payload.deadline;
      }
      if (Object.prototype.hasOwnProperty.call(payload, 'priority')) {
        allowedUpdates.priority = payload.priority;
      }

      const task = await TaskModel.findByIdAndUpdate(
        id,
        { $set: allowedUpdates },
        { new: true, runValidators: true }
      );

      if (!task) {
        throw new AppError('Không tìm thấy công việc để cập nhật', 404);
      }

      return serializeTask(task);
    },

    async updateTaskStatus(id, isCompleted) {
      const task = await TaskModel.findByIdAndUpdate(
        id,
        { $set: { isCompleted } },
        { new: true, runValidators: true }
      );

      if (!task) {
        throw new AppError('Không tìm thấy công việc để cập nhật trạng thái', 404);
      }

      return serializeTask(task);
    },

    async deleteTask(id) {
      const task = await TaskModel.findByIdAndDelete(id);
      if (!task) {
        throw new AppError('Không tìm thấy công việc để xóa', 404);
      }
      return serializeTask(task);
    },
  };
}

const taskService = createTaskService(Task);

module.exports = {
  taskService,
  createTaskService,
  buildFilterQuery,
  buildSortSpec,
  sortTasksByPriority,
  serializeTask,
};

