const sequelize = require('../config/database');
const { Holiday, Notification } = require('../models');

async function updateSystemSchema() {
  console.log('🔄 Starting Database Schema Enhancement for Notifications & Holidays...');

  try {
    // 1. Check and add columns to 'notifications' table
    try {
      const [notifCols] = await sequelize.query('SHOW COLUMNS FROM notifications');
      const existingNotifCols = notifCols.map(c => c.Field);
      console.log('Existing columns in notifications table:', existingNotifCols);

      const addNotifCol = async (colName, colDef) => {
        if (!existingNotifCols.includes(colName)) {
          console.log(`Adding column '${colName}' to notifications table...`);
          await sequelize.query(`ALTER TABLE notifications ADD COLUMN ${colDef}`);
        }
      };

      await addNotifCol('category', "category VARCHAR(50) DEFAULT 'GENERAL'");
      await addNotifCol('priority', "priority VARCHAR(20) DEFAULT 'NORMAL'");
      await addNotifCol('target_type', "target_type VARCHAR(50) DEFAULT 'ALL_EMPLOYEES'");
      await addNotifCol('sender_id', "sender_id INT NULL");
      await addNotifCol('sender_name', "sender_name VARCHAR(100) NULL");
      await addNotifCol('sender_role', "sender_role VARCHAR(50) NULL");
      await addNotifCol('recipient_employee_code', "recipient_employee_code VARCHAR(50) NULL");
      await addNotifCol('recipient_name', "recipient_name VARCHAR(100) NULL");
      await addNotifCol('read_at', "read_at DATETIME NULL");
      await addNotifCol('related_id', "related_id INT NULL");
    } catch (err) {
      console.warn('⚠️ Notifications table column check warning (might be SQLite or auto-synced):', err.message);
    }

    // 2. Check and add columns to 'holidays' table
    try {
      const [holidayCols] = await sequelize.query('SHOW COLUMNS FROM holidays');
      const existingHolidayCols = holidayCols.map(c => c.Field);
      console.log('Existing columns in holidays table:', existingHolidayCols);

      const addHolidayCol = async (colName, colDef) => {
        if (!existingHolidayCols.includes(colName)) {
          console.log(`Adding column '${colName}' to holidays table...`);
          await sequelize.query(`ALTER TABLE holidays ADD COLUMN ${colDef}`);
        }
      };

      await addHolidayCol('category', "category VARCHAR(100) DEFAULT 'Public Holiday'");
      await addHolidayCol('scope', "scope VARCHAR(50) DEFAULT 'State / Province'");
      await addHolidayCol('state', "state VARCHAR(100) NULL");
      await addHolidayCol('region_city', "region_city VARCHAR(100) NULL");
      await addHolidayCol('classification', "classification VARCHAR(20) DEFAULT 'FIXED'");
      await addHolidayCol('verification_status', "verification_status VARCHAR(50) DEFAULT 'VERIFIED'");
      await addHolidayCol('publish_status', "publish_status VARCHAR(30) DEFAULT 'PUBLISHED'");
      await addHolidayCol('announced', "announced TINYINT(1) DEFAULT 0");
      await addHolidayCol('announced_at', "announced_at DATETIME NULL");
    } catch (err) {
      console.warn('⚠️ Holidays table column check warning:', err.message);
    }

    // 3. Seed verified International Observances & Fixed Festival Master
    console.log('🌍 Seeding verified International Observances and Gujarat Festival Master...');
    const currentYear = new Date().getFullYear();
    const years = [currentYear, currentYear + 1];

    const internationalObservances = [
      { name: 'International Women\'s Day', monthDay: '03-08', desc: 'Global celebration of economic, political, and social achievements of women (UN Observance)' },
      { name: 'World Health Day', monthDay: '04-07', desc: 'Global health awareness day under the sponsorship of the World Health Organization (WHO)' },
      { name: 'Earth Day', monthDay: '04-22', desc: 'Worldwide event demonstrating support for environmental protection' },
      { name: 'International Workers\' Day', monthDay: '05-01', desc: 'Celebration of labourers and the working classes (May Day)' },
      { name: 'World Environment Day', monthDay: '06-05', desc: 'United Nations day for encouraging worldwide awareness and action for the environment' },
      { name: 'International Day of Yoga', monthDay: '06-21', desc: 'UN recognized celebration of ancient physical, mental and spiritual practice' },
      { name: 'International Youth Day', monthDay: '08-12', desc: 'Designated by the UN to draw attention to youth issues worldwide' },
      { name: 'International Day of Peace', monthDay: '09-21', desc: 'UN designated day devoted to strengthening the ideals of peace' },
      { name: 'World Mental Health Day', monthDay: '10-10', desc: 'Global mental health education, awareness and advocacy' },
      { name: 'United Nations Day', monthDay: '10-24', desc: 'Marks anniversary of the entry into force of the UN Charter in 1945' },
      { name: 'Human Rights Day', monthDay: '12-10', desc: 'Commemorates the day the UN adopted the Universal Declaration of Human Rights' }
    ];

    const fixedGujaratFestivals = [
      { name: 'Makar Sankranti / Uttarayan', monthDay: '01-14', desc: 'Famous Gujarat Kite Flying festival and harvest celebration', type: 'Public Holiday', is_optional: false },
      { name: 'Vasi Uttarayan', monthDay: '01-15', desc: 'Second day of Uttarayan kite celebrations in Gujarat', type: 'Regional/State Holiday', is_optional: true },
      { name: 'Republic Day', monthDay: '01-26', desc: 'National celebration of Constitution of India', type: 'National Holiday', is_optional: false },
      { name: 'Dr. B.R. Ambedkar Jayanti', monthDay: '04-14', desc: 'Commemorating the father of Indian Constitution', type: 'Public Holiday', is_optional: false },
      { name: 'Gujarat Day / Labour Day', monthDay: '05-01', desc: 'Foundation of Gujarat state & International Labour Day', type: 'Regional/State Holiday', is_optional: false },
      { name: 'Independence Day', monthDay: '08-15', desc: 'National Independence Day of India', type: 'National Holiday', is_optional: false },
      { name: 'Mahatma Gandhi Jayanti', monthDay: '10-02', desc: 'National holiday honoring the father of the nation', type: 'National Holiday', is_optional: false },
      { name: 'Sardar Vallabhbhai Patel Jayanti', monthDay: '10-31', desc: 'National Unity Day commemorating Iron Man of India', type: 'Regional/State Holiday', is_optional: true },
      { name: 'Christmas', monthDay: '12-25', desc: 'Worldwide celebration of Christmas', type: 'Public Holiday', is_optional: false }
    ];

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    for (const year of years) {
      // 1. Insert International Observances (Scope: Global, Category: International Observance, informational)
      for (const obs of internationalObservances) {
        const dateStr = `${year}-${obs.monthDay}`;
        const d = new Date(dateStr);
        const dayName = daysOfWeek[d.getDay()];
        const dayNum = String(d.getDate()).padStart(2, '0');
        const monthShort = months[d.getMonth()];

        const existing = await Holiday.findOne({
          where: {
            holiday_date: dateStr,
            name: obs.name,
            country: 'GLOBAL'
          }
        });

        if (!existing) {
          await Holiday.create({
            name: obs.name,
            holiday_date: dateStr,
            day: dayNum,
            day_name: dayName,
            month: monthShort,
            description: obs.desc,
            type: 'International Observance',
            category: 'International Observance',
            scope: 'Global / International',
            source: 'un_observance',
            country: 'GLOBAL',
            calendar_region: 'ALL',
            state: null,
            classification: 'FIXED',
            verification_status: 'VERIFIED',
            publish_status: 'PUBLISHED',
            is_optional: true, // Observances do not mark absent
            is_custom: false,
            status: 'ACTIVE'
          });
        }
      }

      // 2. Insert Fixed Gujarat / National Festivals
      for (const fest of fixedGujaratFestivals) {
        const dateStr = `${year}-${fest.monthDay}`;
        const d = new Date(dateStr);
        const dayName = daysOfWeek[d.getDay()];
        const dayNum = String(d.getDate()).padStart(2, '0');
        const monthShort = months[d.getMonth()];

        const existing = await Holiday.findOne({
          where: {
            holiday_date: dateStr,
            name: fest.name,
            country: 'IN',
            calendar_region: 'GJ'
          }
        });

        if (!existing) {
          await Holiday.create({
            name: fest.name,
            holiday_date: dateStr,
            day: dayNum,
            day_name: dayName,
            month: monthShort,
            description: fest.desc,
            type: fest.type,
            category: fest.type === 'National Holiday' ? 'National Holiday' : (fest.type === 'Regional/State Holiday' ? 'Regional and State Holidays' : 'Public Holiday'),
            scope: fest.type === 'National Holiday' ? 'Country' : 'State / Province',
            source: 'system',
            country: 'IN',
            calendar_region: 'GJ',
            state: 'Gujarat',
            classification: 'FIXED',
            verification_status: 'VERIFIED',
            publish_status: 'PUBLISHED',
            is_optional: Boolean(fest.is_optional),
            is_custom: false,
            status: 'ACTIVE'
          });
        }
      }
    }

    console.log('✅ Database Schema Enhancement & Permanent Festival Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  }
}

updateSystemSchema();
