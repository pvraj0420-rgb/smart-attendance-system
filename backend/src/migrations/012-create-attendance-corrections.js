'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('attendance_corrections', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'employees', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      attendance_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'attendance', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      attendance_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      requested_check_in: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      requested_check_out: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      status: {
        type: Sequelize.STRING(20),
        defaultValue: 'PENDING'
      },
      reviewed_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      admin_remarks: {
        type: Sequelize.TEXT,
        allowNull: true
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

    await queryInterface.addIndex('attendance_corrections', ['employee_id']);
    await queryInterface.addIndex('attendance_corrections', ['status']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('attendance_corrections');
  }
};
