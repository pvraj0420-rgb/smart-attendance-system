import React, { useState, useEffect } from 'react';
import {
  LuCircleHelp as LuHelpCircle,
  LuTicket,
  LuPlus,
  LuTrash2,
  LuPen as LuEdit2,
  LuSearch,
  LuCircleCheck as LuCheckCircle2,
  LuCircleAlert as LuAlertCircle,
  LuX,
  LuClock,
  LuMessageSquare,
  LuUser,
  LuMail,
  LuTag,
  LuFilter
} from 'react-icons/lu';
import {
  getAdminFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  getAdminTickets,
  updateTicketStatus
} from '../../../services/admin/adminService';

const FAQ_CATEGORIES = [
  'General',
  'Attendance',
  'GPS Geofence',
  'QR Code',
  'RFID Badge',
  'Leaves',
  'Account & Login',
  'Attendance Correction',
  'Reports'
];

const SupportFaqTab = () => {
  const [activeSubTab, setActiveSubTab] = useState('faqs'); // 'faqs' | 'tickets'
  const [loading, setLoading] = useState(true);
  const [faqs, setFaqs] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [toast, setToast] = useState(null);

  // FAQ state
  const [faqSearch, setFaqSearch] = useState('');
  const [selectedFaqCat, setSelectedFaqCat] = useState('ALL');
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'Attendance',
    sort_order: 0,
    status: 'PUBLISHED'
  });

  // Ticket state
  const [ticketSearch, setTicketSearch] = useState('');
  const [selectedTicketStatus, setSelectedTicketStatus] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketUpdateStatus, setTicketUpdateStatus] = useState('IN_PROGRESS');
  const [ticketAdminNotes, setTicketAdminNotes] = useState('');
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [faqRes, ticketRes] = await Promise.allSettled([
        getAdminFaqs(),
        getAdminTickets()
      ]);

      if (faqRes.status === 'fulfilled' && faqRes.value?.data) {
        setFaqs(faqRes.value.data);
      }
      if (ticketRes.status === 'fulfilled' && ticketRes.value?.data) {
        setTickets(ticketRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load support/faq data:', err);
      showToast('Error loading support data from server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // FAQ Actions
  const handleOpenAddFaq = () => {
    setEditingFaq(null);
    setFaqForm({
      question: '',
      answer: '',
      category: 'Attendance',
      sort_order: faqs.length + 1,
      status: 'PUBLISHED'
    });
    setFaqModalOpen(true);
  };

  const handleOpenEditFaq = (faq) => {
    setEditingFaq(faq);
    setFaqForm({
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || 'Attendance',
      sort_order: faq.sort_order || 0,
      status: faq.status || 'PUBLISHED'
    });
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      alert('Question and Answer are required.');
      return;
    }

    try {
      if (editingFaq) {
        await updateFaq(editingFaq.id, faqForm);
        showToast('FAQ updated successfully!');
      } else {
        await createFaq(faqForm);
        showToast('New FAQ created successfully!');
      }
      setFaqModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      showToast('Error saving FAQ', 'error');
    }
  };

  const handleDeleteFaq = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await deleteFaq(id);
      showToast('FAQ deleted successfully');
      loadData();
    } catch (err) {
      console.error(err);
      showToast('Error deleting FAQ', 'error');
    }
  };

  // Ticket Actions
  const handleOpenTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setTicketUpdateStatus(ticket.status || 'IN_PROGRESS');
    setTicketAdminNotes(ticket.admin_notes || '');
    setTicketModalOpen(true);
  };

  const handleSaveTicketStatus = async () => {
    if (!selectedTicket) return;
    try {
      await updateTicketStatus(selectedTicket.id, {
        status: ticketUpdateStatus,
        admin_notes: ticketAdminNotes
      });
      showToast(`Ticket ${selectedTicket.ticket_id} updated to ${ticketUpdateStatus}`);
      setTicketModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      showToast('Error updating ticket', 'error');
    }
  };

  // Filters
  const filteredFaqs = faqs.filter((f) => {
    const matchCat = selectedFaqCat === 'ALL' || f.category === selectedFaqCat;
    const matchSearch =
      !faqSearch ||
      f.question?.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer?.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.category?.toLowerCase().includes(faqSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const filteredTickets = tickets.filter((t) => {
    const matchStatus = selectedTicketStatus === 'ALL' || t.status === selectedTicketStatus;
    const matchSearch =
      !ticketSearch ||
      t.ticket_id?.toLowerCase().includes(ticketSearch.toLowerCase()) ||
      t.name?.toLowerCase().includes(ticketSearch.toLowerCase()) ||
      t.subject?.toLowerCase().includes(ticketSearch.toLowerCase()) ||
      t.category?.toLowerCase().includes(ticketSearch.toLowerCase());
    return matchStatus && matchSearch;
  });

  if (loading) {
    return (
      <div className="app-card p-12 text-center text-slate-500 dark:text-slate-400 space-y-3">
        <div className="w-8 h-8 border-3 border-[#00B8B0] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold">Loading FAQs and support queue from database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-pop-in ${
            toast.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {toast.type === 'error' ? <LuAlertCircle size={16} /> : <LuCheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header and Sub-Tab Navigation */}
      <div className="app-card p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#24566B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0">
              <LuHelpCircle size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Support & Helpdesk Console
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage dynamic knowledge-base FAQs and review employee support inquiries in real-time.
              </p>
            </div>
          </div>

          {/* Sub-tab pills */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-[#0B3047] rounded-xl border border-slate-200 dark:border-[#24566B] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveSubTab('faqs')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                activeSubTab === 'faqs'
                  ? 'bg-white dark:bg-[#082B40] text-[#00B8B0] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <LuHelpCircle size={14} />
              <span>Knowledge FAQs ({faqs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('tickets')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                activeSubTab === 'tickets'
                  ? 'bg-white dark:bg-[#082B40] text-[#00B8B0] shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <LuTicket size={14} />
              <span>Support Tickets ({tickets.length})</span>
              {tickets.filter((t) => t.status === 'OPEN').length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              )}
            </button>
          </div>
        </div>

        {/* SUBTAB 1: FAQs */}
        {activeSubTab === 'faqs' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <LuSearch
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder="Search FAQs by keywords..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                  />
                </div>

                <select
                  value={selectedFaqCat}
                  onChange={(e) => setSelectedFaqCat(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white font-bold"
                >
                  <option value="ALL">All Categories</option>
                  {FAQ_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleOpenAddFaq}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold transition shadow-xs self-start md:self-auto"
              >
                <LuPlus size={14} />
                <span>Create New FAQ</span>
              </button>
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-[#24566B] rounded-2xl text-slate-500 text-xs">
                No FAQs match your search or filter criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredFaqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-xl bg-slate-50/70 dark:bg-[#082B40]/70 border border-slate-200 dark:border-[#24566B] flex flex-col md:flex-row md:items-start justify-between gap-4 transition hover:border-[#00B8B0]/50"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-200 dark:bg-[#0B3047] text-slate-700 dark:text-slate-300">
                          {faq.category}
                        </span>
                        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                          {faq.question}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 self-end md:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEditFaq(faq)}
                        title="Edit FAQ"
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition"
                      >
                        <LuEdit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id)}
                        title="Delete FAQ"
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      >
                        <LuTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 2: TICKETS */}
        {activeSubTab === 'tickets' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <LuSearch
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder="Search tickets by ID, name, subject..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                  />
                </div>

                <select
                  value={selectedTicketStatus}
                  onChange={(e) => setSelectedTicketStatus(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white font-bold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-[#24566B] rounded-2xl text-slate-500 text-xs">
                No support tickets found matching current filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#24566B] text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3">Ticket ID</th>
                      <th className="py-3 px-3">Submitter</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Subject</th>
                      <th className="py-3 px-3">Priority</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#24566B]/50">
                    {filteredTickets.map((t) => (
                      <tr
                        key={t.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-[#0B3047]/40 transition"
                      >
                        <td className="py-3 px-3 font-mono font-bold text-[#00B8B0]">
                          {t.ticket_id}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900 dark:text-white">{t.name}</div>
                          <div className="text-[10px] text-slate-400">{t.email}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                          {t.category}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200 max-w-xs truncate">
                          {t.subject}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              t.priority === 'CRITICAL' || t.priority === 'HIGH'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              t.status === 'RESOLVED'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : t.status === 'IN_PROGRESS'
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                : t.status === 'CLOSED'
                                ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenTicketModal(t)}
                            className="px-2.5 py-1 text-xs font-bold text-[#00B8B0] hover:bg-[#00B8B0]/10 rounded-lg transition"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* FAQ Add/Edit Modal */}
      {faqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-pop-in">
          <div className="app-card w-full max-w-xl p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-[#24566B]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {editingFaq ? 'Edit FAQ Item' : 'Create New Knowledge FAQ'}
              </h3>
              <button
                onClick={() => setFaqModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <LuX size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  placeholder="e.g. How do I request a correction for a missed punch?"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={faqForm.category}
                    onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white"
                  >
                    {FAQ_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={faqForm.sort_order}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, sort_order: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Answer *
                </label>
                <textarea
                  rows={4}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  placeholder="Provide complete step-by-step guidance..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0B3047] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white font-bold rounded-xl shadow-xs"
                >
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Management Modal */}
      {ticketModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-pop-in">
          <div className="app-card w-full max-w-xl p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-[#24566B]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#00B8B0] text-sm">
                  {selectedTicket.ticket_id}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {selectedTicket.category}
                </span>
              </div>
              <button
                onClick={() => setTicketModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <LuX size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B3047]/60 space-y-1">
                <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {selectedTicket.subject}
                </div>
                <div className="text-slate-500 text-[11px]">
                  Submitted by <strong>{selectedTicket.name}</strong> ({selectedTicket.email})
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ticket Description / Inconvenience Report
                </label>
                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {selectedTicket.message}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Update Resolution Status
                </label>
                <select
                  value={ticketUpdateStatus}
                  onChange={(e) => setTicketUpdateStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl text-slate-900 dark:text-white font-bold"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Resolution Notes
                </label>
                <textarea
                  rows={3}
                  value={ticketAdminNotes}
                  onChange={(e) => setTicketAdminNotes(e.target.value)}
                  placeholder="Record resolution steps taken or feedback to employee..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0B3047] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTicketStatus}
                  className="px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white font-bold rounded-xl shadow-xs"
                >
                  Update Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportFaqTab;
