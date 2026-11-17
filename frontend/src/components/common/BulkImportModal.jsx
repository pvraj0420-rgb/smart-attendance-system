import React, { useState, useRef } from 'react';
import { LuCloudUpload as LuUploadCloud, LuFileSpreadsheet, LuDownload, LuCircleCheck as LuCheckCircle2, LuCircleAlert as LuAlertCircle, LuX, LuFileText, LuTable } from 'react-icons/lu';
import { parseSpreadsheetFile, downloadTemplate } from '../../utils/excelHelper';

/**
 * Universal Bulk Import Modal supporting Excel (.xlsx, .xls) and CSV file uploads
 * with live spreadsheet preview and template download.
 */
const BulkImportModal = ({
  isOpen,
  onClose,
  onImport,
  title = 'Bulk Import Records',
  description = 'Upload an Excel (.xlsx, .xls) or CSV file with the required column headers.',
  columns = [],
  sampleData = [],
  baseFileName = 'Import_Template',
  loading = false,
}) => {
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [parseError, setParseError] = useState('');
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'paste'
  const [pastedText, setPastedText] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setParseError('');
    try {
      const result = await parseSpreadsheetFile(selectedFile);
      if (result.rows.length === 0) {
        throw new Error('The uploaded file contains no data rows.');
      }
      setFile(selectedFile);
      setParsedData(result);
    } catch (err) {
      console.error('File parse error:', err);
      setParseError(err.message || 'Failed to parse file. Please verify it is a valid Excel or CSV.');
      setFile(null);
      setParsedData(null);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;

    setParseError('');
    try {
      const result = await parseSpreadsheetFile(droppedFile);
      if (result.rows.length === 0) {
        throw new Error('The uploaded file contains no data rows.');
      }
      setFile(droppedFile);
      setParsedData(result);
    } catch (err) {
      console.error('Drop parse error:', err);
      setParseError(err.message || 'Failed to parse file.');
    }
  };

  const handleManualTextChange = (text) => {
    setPastedText(text);
    setParseError('');

    if (!text.trim()) {
      setParsedData(null);
      return;
    }

    try {
      const lines = text.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        setParsedData(null);
        return;
      }

      const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));
      const rows = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
        const row = {};
        headers.forEach((h, idx) => {
          row[h] = values[idx] || '';
        });
        rows.push(row);
      }

      setParsedData({
        fileName: 'Pasted_Text.csv',
        fileSize: text.length,
        rowCount: rows.length,
        headers,
        rows,
      });
    } catch (err) {
      console.error('Pasted text parse error:', err);
      setParseError('Failed to parse pasted CSV lines.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsedData || parsedData.rows.length === 0) {
      setParseError('Please upload an Excel/CSV file or paste valid CSV data first.');
      return;
    }

    onImport(parsedData.rows, parsedData);
  };

  const clearSelection = () => {
    setFile(null);
    setParsedData(null);
    setPastedText('');
    setParseError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col animate-scale-up">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <LuFileSpreadsheet size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">{description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <LuX size={18} />
          </button>
        </div>

        {/* Template Download Ribbon */}
        <div className="my-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] text-slate-600 dark:text-slate-300">
            <span className="font-bold">Need a template?</span> Download formatted spreadsheet:
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadTemplate(columns, sampleData, baseFileName, 'xlsx')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-[11px] font-bold hover:bg-emerald-100 transition cursor-pointer"
            >
              <LuDownload size={12} />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => downloadTemplate(columns, sampleData, baseFileName, 'csv')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg text-[11px] font-bold hover:bg-blue-100 transition cursor-pointer"
            >
              <LuDownload size={12} />
              <span>CSV (.csv)</span>
            </button>
          </div>
        </div>

        {/* Input Switch Tabs */}
        <div className="flex items-center gap-2 mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-[#00B8B0] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <LuUploadCloud size={13} />
            <span>Upload File (Excel / CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'paste'
                ? 'bg-[#00B8B0] text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <LuFileText size={13} />
            <span>Paste Raw CSV</span>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-y-auto space-y-3 pr-1">
          {activeTab === 'upload' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition ${
                file
                  ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#00B8B0] bg-slate-50/50 dark:bg-slate-800/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-2xl bg-[#00B8B0]/10 text-[#00B8B0] flex items-center justify-center mb-2">
                <LuUploadCloud size={24} />
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {file ? file.name : 'Click to select or drag and drop Excel / CSV file'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Supports Microsoft Excel (.xlsx, .xls) and Comma-Separated Values (.csv)
              </p>

              {file && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                    <LuCheckCircle2 size={13} />
                    <span>{(file.size / 1024).toFixed(1)} KB • {parsedData?.rowCount || 0} rows parsed</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearSelection();
                    }}
                    className="text-xs text-rose-500 hover:underline font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Paste comma-separated CSV rows (first row must be column headers):
              </label>
              <textarea
                rows={5}
                value={pastedText}
                onChange={(e) => handleManualTextChange(e.target.value)}
                placeholder={`e.g.\n${columns.join(',')}\n${sampleData[0] ? Object.values(sampleData[0]).join(',') : ''}`}
                className="w-full font-mono text-xs p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#00B8B0]/30 text-slate-900 dark:text-white"
              />
            </div>
          )}

          {parseError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <LuAlertCircle size={15} className="shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Parsed Live Preview Table */}
          {parsedData && parsedData.rows.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <LuTable size={13} className="text-[#00B8B0]" />
                  <span>Preview Data ({parsedData.rowCount} rows ready)</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  Showing first {Math.min(5, parsedData.rows.length)} of {parsedData.rowCount} rows
                </span>
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto max-h-40">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-1.5 px-2.5">#</th>
                      {parsedData.headers.slice(0, 7).map((h) => (
                        <th key={h} className="py-1.5 px-2.5 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {parsedData.rows.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="py-1 px-2.5 text-slate-400 font-mono text-[10px]">{idx + 1}</td>
                        {parsedData.headers.slice(0, 7).map((h) => (
                          <td key={h} className="py-1 px-2.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                            {String(row[h] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !parsedData || parsedData.rows.length === 0}
              className="px-4 py-2 text-xs font-bold bg-[#00B8B0] hover:bg-[#009E97] text-white rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <LuUploadCloud size={15} />
              <span>{loading ? 'Importing Data...' : `Confirm & Import (${parsedData?.rowCount || 0})`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BulkImportModal;
