const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LegalPage = sequelize.define('LegalPage', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  page_key: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  subtitle: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  content: {
    type: DataTypes.TEXT('long'),
    allowNull: false,
    get() {
      const raw = this.getDataValue('content');
      if (!raw) return [];
      try {
        return JSON.parse(raw);
      } catch (e) {
        return raw;
      }
    },
    set(value) {
      if (typeof value === 'object') {
        this.setDataValue('content', JSON.stringify(value));
      } else {
        this.setDataValue('content', value);
      }
    }
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'PUBLISHED'
  },
  effective_date: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  version: {
    type: DataTypes.STRING(20),
    allowNull: true,
    defaultValue: '1.0'
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'legal_pages',
  timestamps: true,
  underscored: true
});

module.exports = LegalPage;
