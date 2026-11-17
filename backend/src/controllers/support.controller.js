const { SupportFaq, SupportTicket, User, Employee, AuditLog } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Public / Authenticated: Get published FAQs
 */
const getPublicFaqs = async (req, res, next) => {
  try {
    const faqs = await SupportFaq.findAll({
      where: { status: 'PUBLISHED' },
      order: [['sort_order', 'ASC'], ['id', 'ASC']]
    });
    return successResponse(res, 'Published FAQs retrieved', faqs);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all FAQs (Published & Drafts)
 */
const getAdminFaqs = async (req, res, next) => {
  try {
    const faqs = await SupportFaq.findAll({
      order: [['sort_order', 'ASC'], ['id', 'ASC']]
    });
    return successResponse(res, 'All FAQs retrieved', faqs);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create new FAQ
 */
const createFaq = async (req, res, next) => {
  try {
    const { question, answer, category, sort_order, status } = req.body;
    if (!question || !answer) {
      return errorResponse(res, 'Question and answer are required', 400);
    }

    const faq = await SupportFaq.create({
      question,
      answer,
      category: category || 'General',
      sort_order: sort_order || 0,
      status: status || 'PUBLISHED'
    });

    return successResponse(res, 'FAQ created successfully', faq, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update FAQ
 */
const updateFaq = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { question, answer, category, sort_order, status } = req.body;

    const faq = await SupportFaq.findByPk(id);
    if (!faq) {
      return errorResponse(res, 'FAQ not found', 404);
    }

    if (question !== undefined) faq.question = question;
    if (answer !== undefined) faq.answer = answer;
    if (category !== undefined) faq.category = category;
    if (sort_order !== undefined) faq.sort_order = sort_order;
    if (status !== undefined) faq.status = status;

    await faq.save();
    return successResponse(res, 'FAQ updated successfully', faq);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete FAQ
 */
const deleteFaq = async (req, res, next) => {
  try {
    const { id } = req.params;
    const faq = await SupportFaq.findByPk(id);
    if (!faq) {
      return errorResponse(res, 'FAQ not found', 404);
    }

    await faq.destroy();
    return successResponse(res, 'FAQ deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Public or Authenticated: Submit a support ticket
 */
const submitTicket = async (req, res, next) => {
  try {
    const { name, email, category, priority, subject, message } = req.body;

    if (!subject || !subject.trim() || !message || !message.trim()) {
      return errorResponse(res, 'Subject and message are required', 400);
    }

    const ticketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    const userId = req.user?.id || null;
    const employeeId = req.user?.employee_id || null;

    const ticket = await SupportTicket.create({
      ticket_id: ticketId,
      user_id: userId,
      employee_id: employeeId,
      name: name || req.user?.name || 'Authorized User',
      email: email || req.user?.email || 'user@smartattendance.internal',
      category: category || 'ATTENDANCE_PUNCH',
      priority: priority || 'MEDIUM',
      subject: subject.trim(),
      message: message.trim(),
      status: 'OPEN'
    });

    // Audit log
    try {
      if (AuditLog && userId) {
        await AuditLog.create({
          user_id: userId,
          action: 'SUPPORT_TICKET_SUBMIT',
          module: 'Support',
          description: `Created ticket ${ticketId}: ${subject.trim()}`
        }).catch(() => null);
      }
    } catch (e) {}

    return successResponse(res, 'Support ticket created successfully', ticket, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticated: Get my support tickets
 */
const getMyTickets = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return errorResponse(res, 'Authentication required', 401);
    }

    const tickets = await SupportTicket.findAll({
      where: { user_id: userId },
      order: [['id', 'DESC']]
    });

    return successResponse(res, 'My support tickets retrieved', tickets);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all support tickets
 */
const getAdminTickets = async (req, res, next) => {
  try {
    const tickets = await SupportTicket.findAll({
      order: [['id', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] }
      ]
    });
    return successResponse(res, 'All support tickets retrieved', tickets);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update support ticket status
 */
const updateTicketStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    const ticket = await SupportTicket.findByPk(id);
    if (!ticket) {
      return errorResponse(res, 'Ticket not found', 404);
    }

    if (status !== undefined) {
      ticket.status = status;
      if (status === 'RESOLVED' || status === 'CLOSED') {
        ticket.resolved_at = new Date();
      }
    }
    if (admin_notes !== undefined) ticket.admin_notes = admin_notes;

    await ticket.save();

    // Audit log
    try {
      if (AuditLog) {
        await AuditLog.create({
          user_id: req.user?.id || null,
          action: 'SUPPORT_TICKET_STATUS_UPDATE',
          module: 'Support',
          description: `Updated ticket ${ticket.ticket_id} to status ${ticket.status}`
        }).catch(() => null);
      }
    } catch (e) {}

    return successResponse(res, `Ticket ${ticket.ticket_id} updated to ${ticket.status}`, ticket);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicFaqs,
  getAdminFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  submitTicket,
  getMyTickets,
  getAdminTickets,
  updateTicketStatus
};
