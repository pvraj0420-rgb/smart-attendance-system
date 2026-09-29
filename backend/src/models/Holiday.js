const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Holiday = sequelize.define('Holiday', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  holiday_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  day: {
    type: DataTypes.STRING(20), // '26'
    allowNull: true
  },
  day_name: {
    type: DataTypes.STRING(30), // 'Monday'
    allowNull: true
  },
  month: {
    type: DataTypes.STRING(20), // 'JAN'
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.STRING(150), // 'Public Holiday', 'Optional Holiday', 'Company Holiday', 'National Holiday'
    defaultValue: 'Public Holiday'
  },
  source: {
    type: DataTypes.STRING(150), // 'calendar_provider', 'system', 'company'
    defaultValue: 'calendar_provider'
  },
  country: {
    type: DataTypes.STRING(150), // 'IN', 'US', etc.
    defaultValue: 'IN'
  },
  calendar_region: {
    type: DataTypes.STRING(150), // 'GJ', 'MH', 'DL', etc.
    defaultValue: 'GJ'
  },
  is_optional: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_custom: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.STRING(20), // 'ACTIVE', 'INACTIVE'
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'holidays',
  timestamps: true,
  indexes: [
    { fields: ['holiday_date'] },
    { fields: ['country'] },
    { fields: ['calendar_region'] },
    { fields: ['type'] },
    {
      unique: true,
      fields: ['holiday_date', 'name', 'country', 'calendar_region']
    }
  ]
});

module.exports = Holiday;
