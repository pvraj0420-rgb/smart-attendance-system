process.env.TZ = 'Asia/Kolkata';
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('./config/database');

const app = require('./app');
const initDatabase = require('./config/initDatabase');
const { initScheduler } = require('./jobs/attendanceScheduler');

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    console.log('[Database]: Initializing database connection and syncing models...');
    await initDatabase();

    // Start automated scheduler
    initScheduler();

    app.listen(PORT, () => {
      console.log(`🚀 Smart HRM Backend Server running smoothly on port ${PORT}`);
      console.log(`📡 API Base: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to database or start server:', error);
    app.listen(PORT, () => {
      console.log(`🚀 Smart HRM Backend Server running on port ${PORT} (Fallback mode)`);
    });
  }
};

startServer();
