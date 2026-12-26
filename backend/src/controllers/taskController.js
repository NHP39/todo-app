const { taskService: defaultTaskService } = require('../services/taskService');
const {
  assertValidObjectId,
  validateTaskPayload,
  validateStatusPayload,
  validateListQuery,
} = require('../utils/validators');

function createTaskController(taskService = defaultTaskService) {
  return {
    async getTasks(req, res, next) {
      try {
        const { filter, search, sortBy } = validateListQuery(req.query);
        const tasks = await taskService.listTasks({ filter, search, sortBy });

        res.status(200).json({
          success: true,
          message: 'Lấy danh sách công việc thành công',
          data: tasks,
          meta: {
            count: tasks.length,
            filter,
            search,
            sortBy,
          },
        });
      } catch (err) {
        next(err);
      }
    },

    async getStats(_req, res, next) {
      try {
        const stats = await taskService.getStats();

        res.status(200).json({
          success: true,
          message: 'Lấy thống kê công việc thành công',
          data: stats,
        });
      } catch (err) {
        next(err);
      }
    },

    async getTaskById(req, res, next) {
      try {
        assertValidObjectId(req.params.id);
        const task = await taskService.getTaskById(req.params.id);

        res.status(200).json({
          success: true,
          message: 'Lấy thông tin công việc thành công',
          data: task,
        });
      } catch (err) {
        next(err);
      }
    },

    async createTask(req, res, next) {
      try {
        const payload = validateTaskPayload(req.body, { isUpdate: false });
        const task = await taskService.createTask(payload);

        res.status(201).json({
          success: true,
          message: 'Thêm công việc thành công',
          data: task,
        });
      } catch (err) {
        next(err);
      }
    },

    async updateTask(req, res, next) {
      try {
        assertValidObjectId(req.params.id);
        const payload = validateTaskPayload(req.body, { isUpdate: true });
        const task = await taskService.updateTask(req.params.id, payload);

        res.status(200).json({
          success: true,
          message: 'Cập nhật công việc thành công',
          data: task,
        });
      } catch (err) {
        next(err);
      }
    },

    async updateTaskStatus(req, res, next) {
      try {
        assertValidObjectId(req.params.id);
        const { isCompleted } = validateStatusPayload(req.body);
        const task = await taskService.updateTaskStatus(req.params.id, isCompleted);

        res.status(200).json({
          success: true,
          message: isCompleted
            ? 'Đã đánh dấu công việc hoàn thành'
            : 'Đã chuyển công việc về chưa hoàn thành',
          data: task,
        });
      } catch (err) {
        next(err);
      }
    },

    async deleteTask(req, res, next) {
      try {
        assertValidObjectId(req.params.id);
        const task = await taskService.deleteTask(req.params.id);

        res.status(200).json({
          success: true,
          message: 'Xóa công việc thành công',
          data: task,
        });
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = {
  ...createTaskController(defaultTaskService),
  createTaskController,
};

