const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes');
const { createTaskRouter } = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

function parseAllowedOrigins(clientUrl) {
  if (!clientUrl || typeof clientUrl !== 'string') {
    return ['http://localhost:5173'];
  }
  return clientUrl
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function createApp(customTaskRoutes = taskRoutes) {
  const app = express();

  const allowedOrigins = parseAllowedOrigins(process.env.CLIENT_URL);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (e.g. curl, Postman, Render health check)
        if (!origin) return callback(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(
          new Error(`CORS: Origin "${origin}" không được phép truy cập API này`)
        );
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const dbStates = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    const dbState = dbStates[mongoose.connection.readyState] || 'unknown';

    res.status(200).json({
      success: true,
      message: 'TaskFlow API đang hoạt động',
      data: {
        status: 'ok',
        database: dbState,
        timestamp: new Date().toISOString(),
        timezone: 'Asia/Ho_Chi_Minh',
        uptimeSeconds: Math.floor(process.uptime()),
      },
    });
  });

  app.use('/api/tasks', customTaskRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp(taskRoutes);

module.exports = app;
module.exports.createApp = createApp;
module.exports.createTaskRouter = createTaskRouter;
module.exports.parseAllowedOrigins = parseAllowedOrigins;

