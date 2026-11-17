const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceLog = sequelize.define('AttendanceLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  attendance_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  action: {
    type: DataTypes.STRING(30), // CHECK_IN, CHECK_OUT, BREAK_IN, BREAK_OUT
    allowNull: false
  },
  attendance_method: {
    type: DataTypes.STRING(30), // QR_CODE, GPS, RFID, MANUAL
    allowNull: false
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: true
  },
  accuracy: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true
  },
  distance_from_office: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  policy_applied: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  verification_status: {
    type: DataTypes.STRING(30),
    defaultValue: 'VERIFIED'
  },
  device_information: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'attendance_logs',
  timestamps: true,
  updatedAt: false,
  underscored: true
});

module.exports = AttendanceLog;
