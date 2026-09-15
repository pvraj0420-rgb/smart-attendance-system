const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RFIDCard = sequelize.define('RFIDCard', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  card_uid: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  status: {
    type: DataTypes.STRING(20), // ACTIVE, INACTIVE, BLOCKED
    defaultValue: 'ACTIVE'
  },
  assigned_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'rfid_cards',
  timestamps: true,
  indexes: [
    { fields: ['card_uid'] },
    { fields: ['employee_id'] }
  ]
});

module.exports = RFIDCard;
