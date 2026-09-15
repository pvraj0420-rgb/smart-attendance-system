const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const QRToken = sequelize.define('QRToken', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  token: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING(20), // ACTIVE, EXPIRED, USED
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'qr_tokens',
  timestamps: true,
  indexes: [
    { fields: ['token'] },
    { fields: ['branch_id'] },
    { fields: ['expires_at'] }
  ]
});

module.exports = QRToken;
