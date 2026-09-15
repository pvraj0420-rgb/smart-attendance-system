'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('holidays', {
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
      holiday_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      day: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      month: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      type: {
        type: Sequelize.STRING(50),
        defaultValue: 'Public Holiday'
      },
      source: {
        type: Sequelize.STRING(50),
        defaultValue: 'calendar_api'
      },
      calendar_region: {
        type: Sequelize.STRING(20),
        defaultValue: 'IN'
      },
      is_optional: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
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

    await queryInterface.addIndex('holidays', ['holiday_date']);
    await queryInterface.addIndex('holidays', ['calendar_region']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('holidays');
  }
};
