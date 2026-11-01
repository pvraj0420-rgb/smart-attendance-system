const sequelize = require('../config/database');

async function updateSchema() {
  try {
    const [cols] = await sequelize.query('SHOW COLUMNS FROM holidays');
    const existing = cols.map(c => c.Field);
    console.log('Existing columns:', existing);

    if (!existing.includes('country')) {
      console.log('Adding country column...');
      await sequelize.query("ALTER TABLE `holidays` ADD COLUMN `country` VARCHAR(50) DEFAULT 'IN' AFTER `source`");
    }

    if (!existing.includes('day_name')) {
      console.log('Adding day_name column...');
      await sequelize.query("ALTER TABLE `holidays` ADD COLUMN `day_name` VARCHAR(30) NULL AFTER `day`");
    }

    console.log('Expanding calendar_region and country column length to VARCHAR(150)...');
    await sequelize.query("ALTER TABLE `holidays` MODIFY COLUMN `calendar_region` VARCHAR(150) DEFAULT 'GJ'");
    await sequelize.query("ALTER TABLE `holidays` MODIFY COLUMN `country` VARCHAR(150) DEFAULT 'IN'");
    await sequelize.query("ALTER TABLE `holidays` MODIFY COLUMN `type` VARCHAR(100) DEFAULT 'Public Holiday'");
    await sequelize.query("ALTER TABLE `holidays` MODIFY COLUMN `source` VARCHAR(100) DEFAULT 'calendar_provider'");

    // Add indexes
    try {
      await sequelize.query("CREATE INDEX `idx_holidays_country` ON `holidays` (`country`)");
    } catch (e) {
      console.log('Index country already exists or skipped:', e.message);
    }

    try {
      await sequelize.query("CREATE INDEX `idx_holidays_region` ON `holidays` (`calendar_region`)");
    } catch (e) {
      console.log('Index region already exists or skipped:', e.message);
    }

    const [updatedCols] = await sequelize.query('SHOW COLUMNS FROM holidays');
    console.log('Updated columns:', updatedCols.map(c => c.Field));
    console.log('Database schema migration for holidays complete!');
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

updateSchema();
