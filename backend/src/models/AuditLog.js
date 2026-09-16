const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  user_name: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  action: {
    type: DataTypes.STRING(100), // LOGIN, CREATE_EMPLOYEE, MARK_ATTENDANCE, APPROVE_LEAVE, GENERATE_PAYROLL, UPDATE_SETTINGS
    allowNull: false
  },
  module: {
    type: DataTypes.STRING(50), // AUTH, EMPLOYEES, ATTENDANCE, LEAVES, PAYROLL, SETTINGS
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ip_address: {
    type: DataTypes.STRING(50),
    defaultValue: '127.0.0.1'
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false,
  underscored: true
});

module.exports = AuditLog;
