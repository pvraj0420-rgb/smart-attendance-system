const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  employee_code: {
    type: DataTypes.STRING(30),
    allowNull: false,
    unique: true
  },
  first_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  last_name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  joining_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  department_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  designation_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  shift_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  manager_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  employment_type: {
    type: DataTypes.STRING(30),
    defaultValue: 'Full-Time' // Full-Time, Part-Time, Contract, Remote, Intern
  },
  salary: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 50000.00
  },
  emergency_contact: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  photo: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  rfid_card_number: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  attendance_pin: {
    type: DataTypes.STRING(10),
    defaultValue: '1234'
  },
  attendance_policy: {
    type: DataTypes.STRING(30),
    defaultValue: 'OFFICE' // 'ANYWHERE', 'OFFICE', 'HYBRID'
  },
  remote_allowed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVE' // ACTIVE, INACTIVE, TERMINATED, ON_LEAVE
  }
}, {
  tableName: 'employees',
  timestamps: true,
  indexes: [
    { fields: ['employee_code'] },
    { fields: ['email'] },
    { fields: ['department_id'] },
    { fields: ['designation_id'] },
    { fields: ['branch_id'] },
    { fields: ['shift_id'] },
    { fields: ['status'] }
  ]
});

module.exports = Employee;
