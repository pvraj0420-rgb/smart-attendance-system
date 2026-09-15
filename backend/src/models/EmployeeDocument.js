const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeDocument = sequelize.define('EmployeeDocument', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  document_name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  document_type: {
    type: DataTypes.STRING(50), // ID Proof, Address Proof, Offer Letter, Resume, Contract
    defaultValue: 'ID Proof'
  },
  file_path: {
    type: DataTypes.STRING(255),
    allowNull: false
  }
}, {
  tableName: 'employee_documents',
  timestamps: true
});

module.exports = EmployeeDocument;
