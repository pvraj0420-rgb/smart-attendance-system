const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Branch = sequelize.define('Branch', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: false,
    defaultValue: 23.0225050 // Example Coordinates
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    allowNull: false,
    defaultValue: 72.5713621
  },
  geofence_radius: {
    type: DataTypes.INTEGER,
    defaultValue: 250 // In meters
  },
  manager_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'branches',
  timestamps: true
});

module.exports = Branch;
