'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('payroll', {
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
      month: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      year: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      basic_salary: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      present_days: {
        type: Sequelize.INTEGER,
        defaultValue: 22
      },
      absent_days: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      late_days: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      overtime_hours: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0.00
      },
      overtime_amount: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00
      },
      bonus: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00
      },
      leave_deduction: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00
      },
      late_penalty: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00
      },
      other_deduction: {
        type: Sequelize.DECIMAL(12, 2),
        defaultValue: 0.00
      },
      net_salary: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false
      },
      payment_method: {
        type: Sequelize.STRING(50),
        defaultValue: 'Direct Bank Deposit'
      },
      status: {
        type: Sequelize.STRING(20),
        defaultValue: 'Generated'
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

    await queryInterface.addConstraint('payroll', {
      fields: ['employee_id', 'month', 'year'],
      type: 'unique',
      name: 'unique_employee_payroll_month_year'
    });
    await queryInterface.addIndex('payroll', ['month', 'year']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('payroll');
  }
};
