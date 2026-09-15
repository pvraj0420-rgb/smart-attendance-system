const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LeaveType = sequelize.define('LeaveType', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(50), // Sick Leave, Casual Leave, Earned Leave, Annual Leave, Maternity, Paternity, Unpaid
    allowNull: false,
    unique: true
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  default_days: {
    type: DataTypes.INTEGER,
    defaultValue: 12
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'leave_types',
  timestamps: true
});

module.exports = LeaveType;
