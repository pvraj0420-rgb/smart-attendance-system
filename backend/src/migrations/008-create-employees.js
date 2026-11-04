'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('employees', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      employee_code: {
        type: Sequelize.STRING(30),
        allowNull: false,
        unique: true
      },
      first_name: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      last_name: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      date_of_birth: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      joining_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      department_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'departments', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      designation_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'designations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      branch_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'branches', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      shift_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'shifts', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      manager_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      employment_type: {
        type: Sequelize.STRING(30),
        defaultValue: 'Full-Time'
      },
      salary: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 50000.00
      },
      emergency_contact: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      photo: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      rfid_card_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true
      },
      attendance_pin: {
        type: Sequelize.STRING(10),
        defaultValue: '1234'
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

    await queryInterface.addIndex('employees', ['employee_code']);
    await queryInterface.addIndex('employees', ['email']);
    await queryInterface.addIndex('employees', ['department_id']);
    await queryInterface.addIndex('employees', ['branch_id']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('employees');
  }
};
