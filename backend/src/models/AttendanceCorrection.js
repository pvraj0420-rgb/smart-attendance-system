const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceCorrection = sequelize.define('AttendanceCorrection', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  attendance_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  attendance_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  requested_check_in: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  requested_check_out: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING(20), // PENDING, APPROVED, REJECTED
    defaultValue: 'PENDING'
  },
  reviewed_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  reviewed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  admin_remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'attendance_corrections',
  timestamps: true,
  indexes: [
    { fields: ['employee_id'] },
    { fields: ['attendance_id'] },
    { fields: ['status'] }
  ]
});

module.exports = AttendanceCorrection;
