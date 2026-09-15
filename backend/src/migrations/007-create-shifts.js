'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('shifts', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      type: {
        type: Sequelize.STRING(50),
        defaultValue: 'Morning'
      },
      start_time: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      end_time: {
        type: Sequelize.STRING(10),
        allowNull: false
      },
      grace_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 15
      },
      break_minutes: {
        type: Sequelize.INTEGER,
        defaultValue: 60
      },
      half_day_time: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: '13:00:00'
      },
      absent_cutoff_time: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: '10:00:00'
      },
      overtime_start_time: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: '18:30:00'
      },
      status: {
        type: Sequelize.STRING(20),
        defaultValue: 'ACTIVE'
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('shifts');
  }
};
