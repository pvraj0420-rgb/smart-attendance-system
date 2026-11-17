'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. legal_pages table
    try {
      const legalPagesCols = await queryInterface.describeTable('legal_pages').catch(() => null);
      if (!legalPagesCols) {
        await queryInterface.createTable('legal_pages', {
          id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: Sequelize.INTEGER
          },
          page_key: {
            type: Sequelize.STRING(50),
            allowNull: false,
            unique: true
          },
          title: {
            type: Sequelize.STRING(255),
            allowNull: false
          },
          subtitle: {
            type: Sequelize.TEXT,
            allowNull: true
          },
          content: {
            type: Sequelize.TEXT('long'),
            allowNull: false
          },
          status: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: 'PUBLISHED'
          },
          effective_date: {
            type: Sequelize.STRING(50),
            allowNull: true
          },
          version: {
            type: Sequelize.STRING(20),
            allowNull: true,
            defaultValue: '1.0'
          },
          updated_by: {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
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
      }
    } catch (err) {
      console.log('Migration 028 legal_pages notice:', err.message);
    }

    // 2. support_faqs table
    try {
      const faqsCols = await queryInterface.describeTable('support_faqs').catch(() => null);
      if (!faqsCols) {
        await queryInterface.createTable('support_faqs', {
          id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: Sequelize.INTEGER
          },
          question: {
            type: Sequelize.TEXT,
            allowNull: false
          },
          answer: {
            type: Sequelize.TEXT,
            allowNull: false
          },
          category: {
            type: Sequelize.STRING(50),
            allowNull: false,
            defaultValue: 'General'
          },
          sort_order: {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0
          },
          status: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: 'PUBLISHED'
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
      }
    } catch (err) {
      console.log('Migration 028 support_faqs notice:', err.message);
    }

    // 3. support_tickets table
    try {
      const ticketsCols = await queryInterface.describeTable('support_tickets').catch(() => null);
      if (!ticketsCols) {
        await queryInterface.createTable('support_tickets', {
          id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: Sequelize.INTEGER
          },
          ticket_id: {
            type: Sequelize.STRING(30),
            allowNull: false,
            unique: true
          },
          user_id: {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
          },
          employee_id: {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
              model: 'employees',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
          },
          name: {
            type: Sequelize.STRING(100),
            allowNull: false
          },
          email: {
            type: Sequelize.STRING(150),
            allowNull: false
          },
          category: {
            type: Sequelize.STRING(50),
            allowNull: false,
            defaultValue: 'ATTENDANCE_PUNCH'
          },
          priority: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: 'MEDIUM'
          },
          subject: {
            type: Sequelize.STRING(255),
            allowNull: false
          },
          message: {
            type: Sequelize.TEXT,
            allowNull: false
          },
          status: {
            type: Sequelize.STRING(20),
            allowNull: false,
            defaultValue: 'OPEN'
          },
          admin_notes: {
            type: Sequelize.TEXT,
            allowNull: true
          },
          resolved_at: {
            type: Sequelize.DATE,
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
      }
    } catch (err) {
      console.log('Migration 028 support_tickets notice:', err.message);
    }
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('support_tickets').catch(() => null);
    await queryInterface.dropTable('support_faqs').catch(() => null);
    await queryInterface.dropTable('legal_pages').catch(() => null);
  }
};
