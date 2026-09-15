const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Holiday = sequelize.define('Holiday', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  holiday_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  day: {
    type: DataTypes.STRING(20), // e.g. 'Monday' or '26'
    allowNull: true
  },
  month: {
    type: DataTypes.STRING(20), // e.g. 'JAN'
    allowNull: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.STRING(50), // Public Holiday, National Holiday, Religious Holiday, Company Holiday, Optional Holiday
    defaultValue: 'Public Holiday'
  },
  source: {
    type: DataTypes.STRING(50), // calendar_api, system, company
    defaultValue: 'calendar_api'
  },
  calendar_region: {
    type: DataTypes.STRING(20), // e.g. 'IN', 'US'
    defaultValue: 'IN'
  },
  is_optional: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVE'
  }
}, {
  tableName: 'holidays',
  timestamps: true,
  indexes: [
    { fields: ['holiday_date'] },
    { fields: ['calendar_region'] },
    {
      unique: true,
      fields: ['holiday_date', 'name', 'calendar_region']
    }
  ]
});

module.exports = Holiday;
