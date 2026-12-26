const express = require('express');
const defaultController = require('../controllers/taskController');

function createTaskRouter(controller = defaultController) {
  const router = express.Router();

  // Declare /stats BEFORE /:id to prevent route collision
  router.get('/stats', controller.getStats);

  router.get('/', controller.getTasks);
  router.post('/', controller.createTask);
  router.get('/:id', controller.getTaskById);
  router.put('/:id', controller.updateTask);
  router.patch('/:id/status', controller.updateTaskStatus);
  router.delete('/:id', controller.deleteTask);

  return router;
}

module.exports = createTaskRouter();
module.exports.createTaskRouter = createTaskRouter;

