'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      const tableDefinition = await queryInterface.describeTable('employees').catch(() => null);
      if (tableDefinition && !tableDefinition.attendance_pin) {
        await queryInterface.addColumn('employees', 'attendance_pin', {
          type: Sequelize.STRING(10),
          allowNull: true,
          defaultValue: '1234'
        });
      }
    } catch (err) {
      // Column may already exist
      console.log('Migration 026 notice:', err.message);
    }
  },

  down: async (queryInterface) => {
    try {
      const tableDefinition = await queryInterface.describeTable('employees').catch(() => null);
      if (tableDefinition && tableDefinition.attendance_pin) {
        await queryInterface.removeColumn('employees', 'attendance_pin');
      }
    } catch (err) {
      console.log('Migration 026 down notice:', err.message);
    }
  }
};

