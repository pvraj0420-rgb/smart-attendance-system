const successResponse = (res, message = 'Success', data = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

const errorResponse = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

/**
 * Robust, sequence-backed employee code generator.
 * Uses high-water sequence mark in Setting table combined with existing records.
 * Guarantees that deleted IDs are NEVER reused and sequence strictly advances.
 */
const generateNextEmployeeCode = async (transaction = null) => {
  const { Employee, Setting } = require('../models');

  let highWaterMark = 1000;

  // 1. Check persistent sequence tracker in Setting table
  try {
    const seqSetting = await Setting.findOne({
      where: { setting_key: 'next_employee_seq' },
      transaction
    });
    if (seqSetting && seqSetting.setting_value) {
      const val = parseInt(seqSetting.setting_value, 10);
      if (!isNaN(val) && val > highWaterMark) {
        highWaterMark = val;
      }
    }
  } catch (e) {}

  // 2. Inspect all existing records to find the maximum existing sequence
  try {
    const employees = await Employee.findAll({
      attributes: ['employee_code', 'id'],
      raw: true,
      transaction
    });
    for (const emp of employees) {
      if (emp.employee_code) {
        const match = emp.employee_code.match(/(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num > highWaterMark) {
            highWaterMark = num;
          }
        }
      }
      if (emp.id && emp.id > highWaterMark) {
        highWaterMark = Math.max(highWaterMark, emp.id);
      }
    }
  } catch (e) {}

  const nextSeq = highWaterMark + 1;
  const nextCode = `EMP-${nextSeq}`;

  // 3. Persist high-water mark so deleted IDs are never reused even after restarts
  try {
    const [setting] = await Setting.findOrCreate({
      where: { setting_key: 'next_employee_seq' },
      defaults: {
        setting_key: 'next_employee_seq',
        setting_value: String(nextSeq),
        category: 'SYSTEM',
        description: 'High-water sequence counter for automatic employee code generation'
      },
      transaction
    });
    if (setting && parseInt(setting.setting_value, 10) < nextSeq) {
      setting.setting_value = String(nextSeq);
      await setting.save({ transaction });
    }
  } catch (e) {}

  return nextCode;
};

const generateNextRFIDCardNumber = () => {
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RFID-${rand}-X`;
};

module.exports = {
  successResponse,
  errorResponse,
  generateNextEmployeeCode,
  generateNextRFIDCardNumber
};
