const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

let server;

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI);

    server = app.listen(PORT, HOST, () => {
      console.log(
        `[SERVER] TaskFlow Backend đang chạy tại http://${HOST}:${PORT} (${process.env.NODE_ENV || 'development'})`
      );
    });
  } catch (error) {
    console.error('[STARTUP ERROR] Không thể khởi động Backend:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[SERVER] Nhận tín hiệu ${signal}, đang đóng kết nối...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      console.log('[SERVER] Đã dừng máy chủ an toàn.');
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();

