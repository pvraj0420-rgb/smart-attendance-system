const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SupportFaq = sequelize.define('SupportFaq', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'General'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'PUBLISHED'
  }
}, {
  tableName: 'support_faqs',
  timestamps: true,
  underscored: true
});

module.exports = SupportFaq;
