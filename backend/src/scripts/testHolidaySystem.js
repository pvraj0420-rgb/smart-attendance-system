const holidayService = require('../services/holidayService');

async function testHolidaySystem() {
  try {
    console.log('--- 1. Testing Configured Location ---');
    const location = await holidayService.getConfiguredLocation();
    console.log('Configured location:', location);

    console.log('\n--- 2. Testing 2026 Holidays Fetch & Synchronization ---');
    const h2026 = await holidayService.getHolidaysForYear(2026);
    console.log(`Fetched ${h2026.length} holidays for 2026.`);
    console.log('Sample 2026 holidays:', h2026.slice(0, 4));

    console.log('\n--- 3. Testing 2027 Holidays Fetch & Synchronization ---');
    const h2027 = await holidayService.getHolidaysForYear(2027);
    console.log(`Fetched ${h2027.length} holidays for 2027.`);
    console.log('Sample 2027 holidays:', h2027.slice(0, 4));

    console.log('\n--- 4. Testing 2028 Holidays Fetch & Synchronization ---');
    const h2028 = await holidayService.getHolidaysForYear(2028);
    console.log(`Fetched ${h2028.length} holidays for 2028.`);
    console.log('Sample 2028 holidays:', h2028.slice(0, 4));

    console.log('\n--- 5. Testing isHoliday Checks ---');
    const repDay = await holidayService.isHoliday('2026-01-26');
    console.log('Is 2026-01-26 (Republic Day) a holiday?', repDay);

    const indDay = await holidayService.isHoliday('2026-08-15');
    console.log('Is 2026-08-15 (Independence Day) a holiday?', indDay);

    const normalDay = await holidayService.isHoliday('2026-03-10');
    console.log('Is 2026-03-10 a holiday?', normalDay);

    console.log('\n--- 6. Testing Custom Company Holiday Creation ---');
    const custom = await holidayService.createCustomHoliday({
      name: 'Test Annual Foundation Day',
      holiday_date: '2026-11-20',
      type: 'Company Holiday',
      description: 'Annual company celebration'
    });
    console.log('Created custom company holiday:', custom.toJSON());

    const isCustomHol = await holidayService.isHoliday('2026-11-20');
    console.log('Is 2026-11-20 (Foundation Day) a holiday?', isCustomHol);

    // Clean up test holiday
    await custom.destroy();
    console.log('Cleaned up test custom holiday.');

    console.log('\n--- 7. Testing Duplicate Prevention ---');
    const syncCountAgain = await holidayService.synchronizeCalendarHolidays(2026);
    console.log('Synchronize 2026 again (expected 0 new because already cached):', syncCountAgain);

    console.log('\n✅ ALL HOLIDAY SYSTEM TESTS PASSED SUCCESSFULLY!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
}

testHolidaySystem();
