import React, { useState, useEffect } from 'react';
import {
  LuFileText,
  LuSave,
  LuEye,
  LuSend,
  LuPlus,
  LuTrash2,
  LuPen as LuEdit2,
  LuArrowUp,
  LuArrowDown,
  LuCircleCheck as LuCheckCircle2,
  LuCircleAlert as LuAlertCircle,
  LuX,
  LuCalendar,
  LuLayers,
  LuScale,
  LuShieldCheck,
  LuCheck,
  LuRotateCcw
} from 'react-icons/lu';
import {
  getAdminLegalPageByKey,
  updateLegalPage,
  publishLegalPage
} from '../../../services/admin/adminService';

const AVAILABLE_ICONS = [
  'LuFileText',
  'LuShieldCheck',
  'LuScale',
  'LuUserCheck',
  'LuShieldAlert',
  'LuCheckCircle2',
  'LuLock',
  'LuClock',
  'LuBuilding2',
  'LuBan',
  'LuMail',
  'LuDatabase',
  'LuGlobe',
  'LuRadio',
  'LuServer',
  'LuEye'
];

const LegalPageEditorTab = ({ pageKey = 'terms', title = 'Terms and Conditions' }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [pageData, setPageData] = useState({
    title: '',
    subtitle: '',
    effective_date: '',
    version: '1.0',
    status: 'PUBLISHED',
    content: []
  });

  const [toast, setToast] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSectionIndex, setEditingSectionIndex] = useState(null);

  // Section Form state
  const [sectionForm, setSectionForm] = useState({
    heading: '',
    icon: 'LuFileText',
    body: '',
    listItemsText: ''
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadPage = async () => {
    try {
      setLoading(true);
      const res = await getAdminLegalPageByKey(pageKey);
      if (res?.data) {
        setPageData({
          title: res.data.title || '',
          subtitle: res.data.subtitle || '',
          effective_date: res.data.effective_date || '',
          version: res.data.version || '1.0',
          status: res.data.status || 'DRAFT',
          content: Array.isArray(res.data.content) ? res.data.content : []
        });
      }
    } catch (err) {
      console.error(`Failed to load ${pageKey} content:`, err);
      showToast(`Failed to load ${title} data from server`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPage();
  }, [pageKey]);

  // Handle Save Draft
  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      const payload = {
        title: pageData.title,
        subtitle: pageData.subtitle,
        effective_date: pageData.effective_date,
        version: pageData.version,
        status: 'DRAFT',
        content: pageData.content
      };
      const res = await updateLegalPage(pageKey, payload);
      if (res?.success) {
        setPageData((prev) => ({ ...prev, status: 'DRAFT' }));
        showToast('Draft changes saved successfully to database!');
      }
    } catch (err) {
      console.error(err);
      showToast('Error saving draft', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Handle Publish Live
  const handlePublish = async () => {
    const confirm = window.confirm(
      `Are you sure you want to publish these changes live? The updated ${title} will be immediately visible to all employees and visitors.`
    );
    if (!confirm) return;

    try {
      setPublishing(true);
      const payload = {
        title: pageData.title,
        subtitle: pageData.subtitle,
        effective_date:
          pageData.effective_date ||
          new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: '2-digit',
            year: 'numeric'
          }),
        version: pageData.version,
        content: pageData.content
      };
      const res = await publishLegalPage(pageKey, payload);
      if (res?.success) {
        setPageData((prev) => ({
          ...prev,
          status: 'PUBLISHED',
          effective_date: payload.effective_date
        }));
        showToast(`🎉 ${title} has been successfully published live!`);
      }
    } catch (err) {
      console.error(err);
      showToast('Error publishing live content', 'error');
    } finally {
      setPublishing(false);
    }
  };

  // Section Modal Helpers
  const openAddSectionModal = () => {
    setEditingSectionIndex(null);
    setSectionForm({
      heading: '',
      icon: 'LuFileText',
      body: '',
      listItemsText: ''
    });
    setSectionModalOpen(true);
  };

  const openEditSectionModal = (idx) => {
    const sec = pageData.content[idx];
    setEditingSectionIndex(idx);
    setSectionForm({
      heading: sec.heading || '',
      icon: sec.icon || 'LuFileText',
      body: sec.body || '',
      listItemsText: Array.isArray(sec.listItems) ? sec.listItems.join('\n') : ''
    });
    setSectionModalOpen(true);
  };

  const handleSaveSection = (e) => {
    e.preventDefault();
    if (!sectionForm.heading.trim()) {
      alert('Section heading is required.');
      return;
    }

    const items = sectionForm.listItemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedSec = {
      id:
        editingSectionIndex !== null
          ? pageData.content[editingSectionIndex].id || `sec-${Date.now()}`
          : `sec-${Date.now()}`,
      heading: sectionForm.heading.trim(),
      icon: sectionForm.icon,
      body: sectionForm.body.trim(),
      ...(items.length > 0 ? { listItems: items } : {})
    };

    const newContent = [...pageData.content];
    if (editingSectionIndex !== null) {
      // Preserve existing callouts, gridCards, contactInfo if present
      const orig = newContent[editingSectionIndex];
      newContent[editingSectionIndex] = { ...orig, ...updatedSec };
    } else {
      newContent.push(updatedSec);
    }

    setPageData((prev) => ({ ...prev, content: newContent }));
    setSectionModalOpen(false);
    showToast(
      editingSectionIndex !== null
        ? 'Section updated in draft list'
        : 'New section added to draft list'
    );
  };

  const handleDeleteSection = (idx) => {
    if (window.confirm('Delete this section from the page?')) {
      const newContent = pageData.content.filter((_, i) => i !== idx);
      setPageData((prev) => ({ ...prev, content: newContent }));
      showToast('Section removed from draft');
    }
  };

  const handleMoveSection = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= pageData.content.length) return;
    const newContent = [...pageData.content];
    const [moved] = newContent.splice(idx, 1);
    newContent.splice(targetIdx, 0, moved);
    setPageData((prev) => ({ ...prev, content: newContent }));
  };

  if (loading) {
    return (
      <div className="app-card p-12 text-center text-slate-500 dark:text-slate-400 space-y-3">
        <div className="w-8 h-8 border-3 border-[#00B8B0] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold">Loading live database content for {title}...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast alert */}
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

      {/* Editor Controls Card */}
      <div className="app-card p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#24566B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0">
              {pageKey === 'terms' ? <LuScale size={20} /> : <LuShieldCheck size={20} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {title} Content Management
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    pageData.status === 'PUBLISHED'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {pageData.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update, add sections, and manage official legal copy stored directly in MySQL.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#0B3047] hover:bg-slate-200 dark:hover:bg-[#123E5B] border border-slate-200 dark:border-[#24566B] flex items-center gap-1.5 transition"
            >
              <LuEye size={14} />
              <span>Preview Live</span>
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5 transition"
            >
              <LuSave size={14} />
              <span>{saving ? 'Saving...' : 'Save Draft'}</span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#00B8B0] hover:bg-[#009E97] shadow-sm hover:shadow transition flex items-center gap-1.5"
            >
              <LuSend size={14} />
              <span>{publishing ? 'Publishing...' : 'Publish Live'}</span>
            </button>
          </div>
        </div>

        {/* Core Metadata Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Page Main Title
            </label>
            <input
              type="text"
              value={pageData.title}
              onChange={(e) => setPageData({ ...pageData, title: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Effective Date / Last Updated
            </label>
            <input
              type="text"
              value={pageData.effective_date}
              onChange={(e) => setPageData({ ...pageData, effective_date: e.target.value })}
              placeholder="e.g. November 04, 2026"
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Hero Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={pageData.subtitle}
              onChange={(e) => setPageData({ ...pageData, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Sections List Card */}
      <div className="app-card p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
            <LuLayers size={18} className="text-[#00B8B0]" />
            <span>Document Sections ({pageData.content.length})</span>
          </div>

          <button
            type="button"
            onClick={openAddSectionModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl text-xs font-bold transition shadow-xs"
          >
            <LuPlus size={14} />
            <span>Add New Section</span>
          </button>
        </div>

        {pageData.content.length === 0 ? (
          <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-[#24566B] rounded-2xl text-slate-500 text-xs">
            No sections yet. Click "Add New Section" above to create content.
          </div>
        ) : (
          <div className="space-y-3">
            {pageData.content.map((sec, idx) => (
              <div
                key={sec.id || idx}
                className="p-4 rounded-xl bg-slate-50/70 dark:bg-[#082B40]/70 border border-slate-200 dark:border-[#24566B] flex flex-col md:flex-row md:items-start justify-between gap-4 transition hover:border-[#00B8B0]/50"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-[#00B8B0]/15 text-[#00B8B0] text-[10px] font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {sec.heading || `Section ${idx + 1}`}
                    </h3>
                    {sec.icon && (
                      <span className="text-[10px] text-slate-400 font-mono">({sec.icon})</span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {sec.body || 'No description body provided.'}
                  </p>

                  {Array.isArray(sec.listItems) && sec.listItems.length > 0 && (
                    <div className="text-[11px] text-[#00B8B0] font-semibold">
                      • {sec.listItems.length} list item(s) included
                    </div>
                  )}
                  {Array.isArray(sec.callouts) && sec.callouts.length > 0 && (
                    <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                      ⚠️ {sec.callouts.length} callout notice(s) included
                    </div>
                  )}
                  {sec.contactInfo && (
                    <div className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                      📧 Contact card attached
                    </div>
                  )}
                </div>

                {/* Section Action Controls */}
                <div className="flex items-center gap-1 self-end md:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveSection(idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 transition"
                  >
                    <LuArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSection(idx, 1)}
                    disabled={idx === pageData.content.length - 1}
                    title="Move Down"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 transition"
                  >
                    <LuArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditSectionModal(idx)}
                    title="Edit Section"
                    className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition"
                  >
                    <LuEdit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(idx)}
                    title="Delete Section"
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

      {/* Edit / Add Section Modal */}
      {sectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-pop-in">
          <div className="app-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl border border-slate-200 dark:border-[#24566B]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {editingSectionIndex !== null ? 'Edit Section' : 'Add New Section'}
              </h3>
              <button
                onClick={() => setSectionModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <LuX size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Heading / Title *
                </label>
                <input
                  type="text"
                  required
                  value={sectionForm.heading}
                  onChange={(e) => setSectionForm({ ...sectionForm, heading: e.target.value })}
                  placeholder="e.g. 3. Attendance Recording Rules & Punch Integrity"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Icon Identifier
                </label>
                <select
                  value={sectionForm.icon}
                  onChange={(e) => setSectionForm({ ...sectionForm, icon: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white font-mono"
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Body Content / Paragraphs
                </label>
                <textarea
                  rows={4}
                  value={sectionForm.body}
                  onChange={(e) => setSectionForm({ ...sectionForm, body: e.target.value })}
                  placeholder="Enter detailed paragraph text here..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Bullet Points (Optional - 1 per line)
                </label>
                <textarea
                  rows={3}
                  value={sectionForm.listItemsText}
                  onChange={(e) =>
                    setSectionForm({ ...sectionForm, listItemsText: e.target.value })
                  }
                  placeholder="Bullet item 1&#10;Bullet item 2&#10;Bullet item 3"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#082B40] border border-slate-200 dark:border-[#24566B] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setSectionModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0B3047] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#00B8B0] hover:bg-[#009E97] text-white font-bold rounded-xl shadow-xs"
                >
                  Save Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-pop-in">
          <div className="bg-white dark:bg-[#082B40] w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 dark:border-[#24566B]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#24566B]">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  Live Preview Mode
                </span>
                <span className="text-xs text-slate-500">Effective: {pageData.effective_date}</span>
              </div>
              <button
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <LuX size={18} />
              </button>
            </div>

            {/* Simulated Hero Header */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-900/10 via-cyan-900/5 to-transparent border border-[#00B8B0]/20 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#00B8B0]/15 text-[#00B8B0] flex items-center justify-center shrink-0">
                {pageKey === 'terms' ? <LuScale size={24} /> : <LuShieldCheck size={24} />}
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white">
                  {pageData.title || 'Page Title'}
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {pageData.subtitle}
                </p>
              </div>
            </div>

            {/* Simulated Sections */}
            <div className="space-y-4">
              {pageData.content.map((sec, idx) => (
                <div
                  key={sec.id || idx}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0B3047]/60 border border-slate-200 dark:border-[#24566B] space-y-2.5"
                >
                  <h3 className="text-sm font-extrabold text-[#00B8B0] flex items-center gap-2">
                    <LuFileText size={16} />
                    <span>{sec.heading}</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {sec.body}
                  </p>
                  {Array.isArray(sec.listItems) && sec.listItems.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-300 pl-1">
                      {sec.listItems.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {Array.isArray(sec.callouts) && sec.callouts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {sec.callouts.map((c, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs space-y-1"
                        >
                          <div className="font-bold text-amber-800 dark:text-amber-300">
                            {c.title}
                          </div>
                          <p className="text-amber-900/80 dark:text-amber-200/80 leading-relaxed">
                            {c.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setPreviewOpen(false)}
                className="px-6 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalPageEditorTab;
