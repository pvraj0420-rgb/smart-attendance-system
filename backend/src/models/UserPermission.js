const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserPermission = sequelize.define('UserPermission', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  permission_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  effect: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: 'ALLOW',
    validate: {
      isIn: [['ALLOW', 'DENY']]
    }
  },
  granted_by: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'user_permissions',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'permission_id']
    }
  ]
});

module.exports = UserPermission;
