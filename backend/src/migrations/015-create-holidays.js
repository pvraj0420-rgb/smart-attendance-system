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
        type: Sequelize.STRING(150),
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
      day_name: {
        type: Sequelize.STRING(30),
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
        type: Sequelize.STRING(150),
        defaultValue: 'Public Holiday'
      },
      source: {
        type: Sequelize.STRING(150),
        defaultValue: 'calendar_provider'
      },
      country: {
        type: Sequelize.STRING(150),
        defaultValue: 'IN'
      },
      calendar_region: {
        type: Sequelize.STRING(150),
        defaultValue: 'GJ'
      },
      is_optional: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      is_custom: {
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
    await queryInterface.addIndex('holidays', ['country']);
    await queryInterface.addIndex('holidays', ['calendar_region']);
    await queryInterface.addIndex('holidays', ['type']);
    await queryInterface.addIndex('holidays', ['holiday_date', 'name', 'country', 'calendar_region'], {
      unique: true,
      name: 'unique_holiday_date_name_country_region'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('holidays');
  }
};
