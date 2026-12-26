const mongoose = require('mongoose');

async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || typeof uri !== 'string' || !uri.trim()) {
    throw new Error(
      'Thiếu biến môi trường MONGODB_URI. Vui lòng cấu hình trong file backend/.env trước khi khởi động server.'
    );
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri.trim(), {
    dbName: 'todo_app',
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `[DB] Đã kết nối MongoDB thành công | Host: ${connection.connection.host} | Database: ${connection.connection.name}`
  );

  return connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};

