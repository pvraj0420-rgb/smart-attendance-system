require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const sequelize = require('../config/database');

async function fixAttendancePin() {
  console.log('🚀 Connecting to database to apply permanent schema fixes...');
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database successfully.');

    const dialect = sequelize.getDialect();
    console.log(`📊 Dialect: ${dialect}`);

    if (dialect === 'mysql') {
      // 1. Check if attendance_pin column exists in employees table
      const [cols] = await sequelize.query("SHOW COLUMNS FROM `employees` LIKE 'attendance_pin';");
      if (cols.length === 0) {
        console.log('➕ Adding column `attendance_pin` to `employees` table...');
        await sequelize.query("ALTER TABLE `employees` ADD COLUMN `attendance_pin` VARCHAR(10) DEFAULT '1234' AFTER `rfid_card_number`;");
        console.log('✅ Successfully added `attendance_pin` column to `employees` table.');
      } else {
        console.log('ℹ️ Column `attendance_pin` already exists in `employees` table.');
      }

      // Ensure all employees have a valid default PIN
      const [updateResult] = await sequelize.query("UPDATE `employees` SET `attendance_pin` = '1234' WHERE `attendance_pin` IS NULL OR `attendance_pin` = '';");
      console.log('✅ Standardized existing employee PINs.');

      // 2. Check if user_permissions table exists
      const [userPermTables] = await sequelize.query("SHOW TABLES LIKE 'user_permissions';");
      if (userPermTables.length === 0) {
        console.log('➕ Creating `user_permissions` table...');
        await sequelize.query(`
          CREATE TABLE IF NOT EXISTS \`user_permissions\` (
            \`id\` INT NOT NULL AUTO_INCREMENT,
            \`user_id\` INT NOT NULL,
            \`permission_id\` INT NOT NULL,
            \`effect\` VARCHAR(10) NOT NULL DEFAULT 'ALLOW',
            \`granted_by\` INT DEFAULT NULL,
            \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (\`id\`),
            UNIQUE KEY \`unique_user_permission\` (\`user_id\`, \`permission_id\`),
            CONSTRAINT \`fk_up_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
            CONSTRAINT \`fk_up_permission\` FOREIGN KEY (\`permission_id\`) REFERENCES \`permissions\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log('✅ Successfully created `user_permissions` table.');
      } else {
        console.log('ℹ️ Table `user_permissions` already exists.');
      }

      // 3. Verify employees table structure
      const [finalCols] = await sequelize.query("SHOW COLUMNS FROM `employees`;");
      console.log('📋 Current `employees` table columns:');
      console.log(finalCols.map(c => c.Field).join(', '));
    }

    console.log('🎉 MySQL database schema fixes completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error applying schema fixes:', error);
    process.exit(1);
  }
}

fixAttendancePin();

