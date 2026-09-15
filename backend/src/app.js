const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const errorHandler = require('./middleware/error.middleware');

// Routes
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin/admin.routes');
const employeeRoutes = require('./routes/employee/employee.routes');
const apiRoutes = require('./routes/api.routes');

const app = express();

// Security & Logging Middlewares (Section 3 & 84)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    system: 'Smart Employee Attendance System',
    version: '1.0',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes (Section 81 & 88)
// 1. Unified REST API Endpoints (/api/employees, /api/attendance, /api/holidays, etc.)
app.use('/api', apiRoutes);

// 2. Auth Routes
app.use('/api/auth', authRoutes);

// 3. Admin & Employee Scoped Routes (Preserves existing frontend compatibility)
app.use('/api/admin', adminRoutes);
app.use('/api/employee', employeeRoutes);

// Global Error Handler
app.use(errorHandler);

module.exports = app;
