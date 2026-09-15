'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('login_logs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      user_email: {
        type: Sequelize.STRING(150),
        allowNull: true
      },
      ip_address: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      device_information: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      login_status: {
        type: Sequelize.STRING(20),
        defaultValue: 'SUCCESS'
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('login_logs', ['user_id']);
    await queryInterface.addIndex('login_logs', ['login_status']);
    await queryInterface.addIndex('login_logs', ['created_at']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('login_logs');
  }
};
