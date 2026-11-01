const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true // null means broadcast to all
  },
  title: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING(50), // CHECKIN_REMINDER, LATE_ALERT, ABSENT_ALERT, LEAVE_STATUS, HOLIDAY, BROADCAST
    defaultValue: 'SYSTEM'
  },
  category: {
    type: DataTypes.STRING(50), // GENERAL, ANNOUNCEMENT, ATTENDANCE, HOLIDAY, URGENT
    defaultValue: 'GENERAL'
  },
  priority: {
    type: DataTypes.STRING(20), // LOW, NORMAL, HIGH, URGENT
    defaultValue: 'NORMAL'
  },
  target_type: {
    type: DataTypes.STRING(50), // ALL_EMPLOYEES, ALL_HR, SPECIFIC_EMPLOYEE
    defaultValue: 'ALL_EMPLOYEES'
  },
  sender_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  sender_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  sender_role: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  recipient_employee_code: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  recipient_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  related_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'notifications',
  timestamps: true,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['target_type'] },
    { fields: ['is_read'] },
    { fields: ['category'] },
    { fields: ['created_at'] }
  ]
});

module.exports = Notification;
