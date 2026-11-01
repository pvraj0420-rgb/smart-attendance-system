const Sequelize = require('sequelize');
const path = require('path');
require('dotenv').config();

// Polyfill Op operators for Sequelize v3 compatibility
const Op = {
  eq: '$eq',
  ne: '$ne',
  gte: '$gte',
  gt: '$gt',
  lte: '$lte',
  lt: '$lt',
  not: '$not',
  is: '$is',
  in: '$in',
  notIn: '$notIn',
  like: '$like',
  notLike: '$notLike',
  iLike: '$iLike',
  notILike: '$notILike',
  between: '$between',
  notBetween: '$notBetween',
  and: '$and',
  or: '$or'
};

Sequelize.Op = Op;
if (!Sequelize.Sequelize) {
  Sequelize.Sequelize = Sequelize;
}

const dialect = process.env.DB_DIALECT || 'mysql';
let sequelize;

if (dialect === 'mysql') {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'attendance_system',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'root',
    {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      dialect: 'mysql',
      logging: false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: true
      }
    }
  );
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || path.resolve(__dirname, '../../database.sqlite'),
    logging: false,
    define: {
      timestamps: true,
      underscored: true
    }
  });
}

module.exports = sequelize;
