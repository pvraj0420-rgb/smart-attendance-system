'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.dropTable('attendance');
    } catch (e) {}

    await queryInterface.createTable('attendance', {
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
      attendance_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      check_in: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      check_out: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      break_in: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      break_out: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      working_hours: {
        type: Sequelize.STRING(30),
        allowNull: true
      },
      overtime_hours: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0.00
      },
      status: {
        type: Sequelize.STRING(30),
        defaultValue: 'Present'
      },
      attendance_method: {
        type: Sequelize.STRING(30),
        defaultValue: 'manual'
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 7),
        allowNull: true
      },
      longitude: {
        type: Sequelize.DECIMAL(10, 7),
        allowNull: true
      },
      remarks: {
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

    await queryInterface.addIndex('attendance', ['employee_id', 'attendance_date'], {
      unique: true,
      name: 'unique_employee_attendance_date'
    });
    await queryInterface.addIndex('attendance', ['attendance_date']);
    await queryInterface.addIndex('attendance', ['status']);
    await queryInterface.addIndex('attendance', ['attendance_method']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('attendance');
  }
};
