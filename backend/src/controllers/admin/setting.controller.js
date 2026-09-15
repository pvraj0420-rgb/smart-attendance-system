const { Setting, AuditLog } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll();
    return successResponse(res, 'System settings retrieved', settings);
  } catch (error) {
    next(error);
  }
};

const getSettingByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const setting = await Setting.findOne({ where: { setting_key: key } });
    if (!setting) return errorResponse(res, `Setting '${key}' not found`, 404);

    return successResponse(res, 'Setting retrieved', setting);
  } catch (error) {
    next(error);
  }
};

const createSetting = async (req, res, next) => {
  try {
    const { setting_key, setting_value, category, description } = req.body;
    if (!setting_key || setting_value === undefined) {
      return errorResponse(res, 'Setting key and value are required', 400);
    }

    const [setting, created] = await Setting.findOrCreate({
      where: { setting_key },
      defaults: { setting_key, setting_value, category: category || 'GENERAL', description }
    });

    if (!created) {
      await setting.update({ setting_value, category: category || setting.category, description });
    }

    return successResponse(res, 'Setting saved successfully', setting, 201);
  } catch (error) {
    next(error);
  }
};

const updateSettingByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { setting_value, description } = req.body;

    const setting = await Setting.findOne({ where: { setting_key: key } });
    if (!setting) return errorResponse(res, `Setting '${key}' not found`, 404);

    if (setting_value !== undefined) setting.setting_value = setting_value;
    if (description !== undefined) setting.description = description;
    await setting.save();

    return successResponse(res, `Setting '${key}' updated successfully`, setting);
  } catch (error) {
    next(error);
  }
};

const deleteSettingByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const setting = await Setting.findOne({ where: { setting_key: key } });
    if (!setting) return errorResponse(res, `Setting '${key}' not found`, 404);

    await setting.destroy();
    return successResponse(res, `Setting '${key}' deleted successfully`);
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const { settings } = req.body;
    if (!Array.isArray(settings)) {
      return errorResponse(res, 'Settings array is required', 400);
    }

    for (const s of settings) {
      await Setting.update(
        { setting_value: s.setting_value },
        { where: { setting_key: s.setting_key } }
      );
    }

    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Super Admin',
      action: 'UPDATE_SETTINGS',
      module: 'SETTINGS',
      description: `Updated ${settings.length} system configuration parameters`
    });

    return successResponse(res, 'Settings updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  getSettingByKey,
  createSetting,
  updateSettingByKey,
  deleteSettingByKey,
  updateSettings
};
