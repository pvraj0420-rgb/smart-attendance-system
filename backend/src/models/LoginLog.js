const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LoginLog = sequelize.define('LoginLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  user_email: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  ip_address: {
    type: DataTypes.STRING(50),
    defaultValue: '127.0.0.1'
  },
  device_information: {
    type: DataTypes.STRING(255),
    defaultValue: 'Desktop Browser (Chrome/Windows)'
  },
  login_status: {
    type: DataTypes.STRING(20), // SUCCESS, FAILED
    defaultValue: 'SUCCESS'
  }
}, {
  tableName: 'login_logs',
  timestamps: true,
  updatedAt: false,
  underscored: true
});

module.exports = LoginLog;

