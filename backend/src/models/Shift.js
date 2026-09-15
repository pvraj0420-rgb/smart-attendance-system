const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Shift = sequelize.define('Shift', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  type: {
    type: DataTypes.STRING(50),
    defaultValue: 'Morning' // Morning, Evening, Night, Flexible, Rotational
  },
  start_time: {
    type: DataTypes.STRING(10), // e.g. '09:00:00'
    allowNull: false
  },
  end_time: {
    type: DataTypes.STRING(10), // e.g. '18:00:00'
    allowNull: false
  },
  grace_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 15
  },
  break_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 60
  },
  half_day_time: {
    type: DataTypes.STRING(10), // e.g. '13:00:00'
    allowNull: false,
    defaultValue: '13:00:00'
  },
  absent_cutoff_time: {
    type: DataTypes.STRING(10), // e.g. '10:00:00'
    allowNull: false,
    defaultValue: '10:00:00'
  },
  overtime_start_time: {
    type: DataTypes.STRING(10), // e.g. '18:30:00'
    allowNull: false,
    defaultValue: '18:30:00'
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'shifts',
  timestamps: true
});

module.exports = Shift;
