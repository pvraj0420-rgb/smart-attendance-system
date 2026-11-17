'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Employees table
    try {
      const empCols = await queryInterface.describeTable('employees').catch(() => null);
      if (empCols) {
        if (!empCols.attendance_policy) {
          await queryInterface.addColumn('employees', 'attendance_policy', {
            type: Sequelize.STRING(30),
            allowNull: false,
            defaultValue: 'OFFICE'
          });
        }
        if (!empCols.remote_allowed) {
          await queryInterface.addColumn('employees', 'remote_allowed', {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false
          });
        }
      }
    } catch (err) {
      console.log('Migration 027 employees notice:', err.message);
    }

    // 2. Attendance table
    try {
      const attCols = await queryInterface.describeTable('attendance').catch(() => null);
      if (attCols) {
        if (!attCols.accuracy) {
          await queryInterface.addColumn('attendance', 'accuracy', {
            type: Sequelize.DECIMAL(8, 2),
            allowNull: true
          });
        }
        if (!attCols.distance_from_office) {
          await queryInterface.addColumn('attendance', 'distance_from_office', {
            type: Sequelize.INTEGER,
            allowNull: true
          });
        }
        if (!attCols.policy_applied) {
          await queryInterface.addColumn('attendance', 'policy_applied', {
            type: Sequelize.STRING(50),
            allowNull: true
          });
        }
        if (!attCols.verification_status) {
          await queryInterface.addColumn('attendance', 'verification_status', {
            type: Sequelize.STRING(30),
            allowNull: true,
            defaultValue: 'VERIFIED'
          });
        }
      }
    } catch (err) {
      console.log('Migration 027 attendance notice:', err.message);
    }

    // 3. Attendance Logs table
    try {
      const logCols = await queryInterface.describeTable('attendance_logs').catch(() => null);
      if (logCols) {
        if (!logCols.accuracy) {
          await queryInterface.addColumn('attendance_logs', 'accuracy', {
            type: Sequelize.DECIMAL(8, 2),
            allowNull: true
          });
        }
        if (!logCols.distance_from_office) {
          await queryInterface.addColumn('attendance_logs', 'distance_from_office', {
            type: Sequelize.INTEGER,
            allowNull: true
          });
        }
        if (!logCols.policy_applied) {
          await queryInterface.addColumn('attendance_logs', 'policy_applied', {
            type: Sequelize.STRING(50),
            allowNull: true
          });
        }
        if (!logCols.verification_status) {
          await queryInterface.addColumn('attendance_logs', 'verification_status', {
            type: Sequelize.STRING(30),
            allowNull: true,
            defaultValue: 'VERIFIED'
          });
        }
      }
    } catch (err) {
      console.log('Migration 027 attendance_logs notice:', err.message);
    }
  },

  down: async (queryInterface) => {
    try {
      const empCols = await queryInterface.describeTable('employees').catch(() => null);
      if (empCols?.attendance_policy) await queryInterface.removeColumn('employees', 'attendance_policy');
      if (empCols?.remote_allowed) await queryInterface.removeColumn('employees', 'remote_allowed');

      const attCols = await queryInterface.describeTable('attendance').catch(() => null);
      if (attCols?.accuracy) await queryInterface.removeColumn('attendance', 'accuracy');
      if (attCols?.distance_from_office) await queryInterface.removeColumn('attendance', 'distance_from_office');
      if (attCols?.policy_applied) await queryInterface.removeColumn('attendance', 'policy_applied');
      if (attCols?.verification_status) await queryInterface.removeColumn('attendance', 'verification_status');

      const logCols = await queryInterface.describeTable('attendance_logs').catch(() => null);
      if (logCols?.accuracy) await queryInterface.removeColumn('attendance_logs', 'accuracy');
      if (logCols?.distance_from_office) await queryInterface.removeColumn('attendance_logs', 'distance_from_office');
      if (logCols?.policy_applied) await queryInterface.removeColumn('attendance_logs', 'policy_applied');
      if (logCols?.verification_status) await queryInterface.removeColumn('attendance_logs', 'verification_status');
    } catch (err) {
      console.log('Migration 027 down notice:', err.message);
    }
  }
};
