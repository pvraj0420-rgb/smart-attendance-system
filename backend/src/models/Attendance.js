const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  attendance_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  check_in: {
    type: DataTypes.STRING(50), // e.g. '09:15:00 AM'
    allowNull: true
  },
  check_out: {
    type: DataTypes.STRING(50), // e.g. '06:15:00 PM'
    allowNull: true
  },
  break_in: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  break_out: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  working_hours: {
    type: DataTypes.STRING(30), // e.g. '8h 00m'
    allowNull: true
  },
  overtime_hours: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00
  },
  status: {
    type: DataTypes.STRING(30), // Present, Late, Half Day, Absent, On Leave, Work From Home, Holiday, Weekend
    defaultValue: 'Present'
  },
  attendance_method: {
    type: DataTypes.STRING(30), // manual, qr, gps, rfid
    defaultValue: 'manual'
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
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'attendance',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'attendance_date']
    },
    { fields: ['attendance_date'] },
    { fields: ['status'] },
    { fields: ['attendance_method'] }
  ]
});

module.exports = Attendance;
