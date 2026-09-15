const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payroll = sequelize.define('Payroll', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  month: {
    type: DataTypes.STRING(20), // e.g. 'May' or '05'
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  basic_salary: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  present_days: {
    type: DataTypes.INTEGER,
    defaultValue: 22
  },
  absent_days: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  late_days: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  overtime_hours: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00
  },
  overtime_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  bonus: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  leave_deduction: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  late_penalty: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  other_deduction: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0.00
  },
  net_salary: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  payment_method: {
    type: DataTypes.STRING(50),
    defaultValue: 'Direct Bank Deposit'
  },
  status: {
    type: DataTypes.STRING(20), // Generated, Approved, Paid, Pending
    defaultValue: 'Generated'
  }
}, {
  tableName: 'payroll',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['employee_id', 'month', 'year']
    },
    { fields: ['month', 'year'] },
    { fields: ['status'] }
  ]
});

module.exports = Payroll;
