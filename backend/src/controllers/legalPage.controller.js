const { LegalPage, User, AuditLog } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Public / Authenticated: Get published legal page by key (terms, privacy, support_info)
 */
const getPublicLegalPage = async (req, res, next) => {
  try {
    const { key } = req.params;
    const page = await LegalPage.findOne({
      where: {
        page_key: key,
        status: 'PUBLISHED'
      },
      include: [{ model: User, as: 'editor', attributes: ['id', 'name', 'email'] }]
    });

    if (!page) {
      // Fallback: check if page exists even as draft for preview or fallback
      const fallback = await LegalPage.findOne({
        where: { page_key: key },
        include: [{ model: User, as: 'editor', attributes: ['id', 'name', 'email'] }]
      });
      if (!fallback) {
        return errorResponse(res, `Legal page '${key}' not found`, 404);
      }
      return successResponse(res, `Legal page '${key}' retrieved`, fallback);
    }

    return successResponse(res, `Legal page '${key}' retrieved successfully`, page);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all legal pages (Drafts and Published)
 */
const getAdminLegalPages = async (req, res, next) => {
  try {
    const pages = await LegalPage.findAll({
      order: [['id', 'ASC']],
      include: [{ model: User, as: 'editor', attributes: ['id', 'name', 'email'] }]
    });
    return successResponse(res, 'All legal pages retrieved', pages);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get single legal page by key (including drafts)
 */
const getAdminLegalPageByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const page = await LegalPage.findOne({
      where: { page_key: key },
      include: [{ model: User, as: 'editor', attributes: ['id', 'name', 'email'] }]
    });

    if (!page) {
      return errorResponse(res, `Legal page '${key}' not found`, 404);
    }

    return successResponse(res, `Admin legal page '${key}' retrieved`, page);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update or save draft of legal page content
 */
const updateLegalPage = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { title, subtitle, content, status, effective_date, version } = req.body;

    const [page, created] = await LegalPage.findOrCreate({
      where: { page_key: key },
      defaults: {
        page_key: key,
        title: title || 'Page Title',
        subtitle: subtitle || '',
        content: content || [],
        status: status || 'DRAFT',
        effective_date: effective_date || new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
        version: version || '1.0',
        updated_by: req.user?.id || null
      }
    });

    if (!created) {
      if (title !== undefined) page.title = title;
      if (subtitle !== undefined) page.subtitle = subtitle;
      if (content !== undefined) page.content = content;
      if (status !== undefined) page.status = status;
      if (effective_date !== undefined) page.effective_date = effective_date;
      if (version !== undefined) page.version = version;
      page.updated_by = req.user?.id || null;
      await page.save();
    }

    // Record Audit Log
    try {
      if (AuditLog) {
        await AuditLog.create({
          user_id: req.user?.id || null,
          action: 'LEGAL_PAGE_UPDATE',
          module: 'Settings',
          description: `Updated legal page '${key}' (Status: ${page.status})`
        }).catch(() => null);
      }
    } catch (e) {}

    return successResponse(res, `Legal page '${key}' saved successfully`, page);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Publish legal page
 */
const publishLegalPage = async (req, res, next) => {
  try {
    const { key } = req.params;
    const page = await LegalPage.findOne({ where: { page_key: key } });

    if (!page) {
      return errorResponse(res, `Legal page '${key}' not found`, 404);
    }

    page.status = 'PUBLISHED';
    page.effective_date = req.body.effective_date || new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });
    page.updated_by = req.user?.id || null;
    await page.save();

    // Record Audit Log
    try {
      if (AuditLog) {
        await AuditLog.create({
          user_id: req.user?.id || null,
          action: 'LEGAL_PAGE_PUBLISH',
          module: 'Settings',
          description: `Published legal page '${key}' with effective date ${page.effective_date}`
        }).catch(() => null);
      }
    } catch (e) {}

    return successResponse(res, `Legal page '${key}' published successfully`, page);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicLegalPage,
  getAdminLegalPages,
  getAdminLegalPageByKey,
  updateLegalPage,
  publishLegalPage
};
