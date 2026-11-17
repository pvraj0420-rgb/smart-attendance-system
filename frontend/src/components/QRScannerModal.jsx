import React, { useState, useEffect } from 'react';
import { LuQrCode, LuX, LuRefreshCw, LuBuilding2, LuShieldCheck, LuZap } from 'react-icons/lu';
import api from '../services/api';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [branchName, setBranchName] = useState('Office Branch');
  const [manualToken, setManualToken] = useState('');
  const [punching, setPunching] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchActiveQR = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.get('/qr/active');
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      if (list.length > 0) {
        const item = list[0];
        setToken(item.token || '');
        setManualToken(item.token || '');
        if (item.qr_image) {
          setQrImage(item.qr_image);
        }
        if (item.branch?.name) {
          setBranchName(item.branch.name);
        }
      }
    } catch (err) {
      console.error('Failed to fetch active QR token', err);
      setFeedback({ error: true, text: 'Unable to reach QR service. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setToken('');
      setManualToken('');
      setQrImage('');
      setFeedback(null);
      fetchActiveQR();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePunch = async (overrideToken) => {
    const finalToken = overrideToken || manualToken || token;
    if (!finalToken.trim()) return;

    setPunching(true);
    try {
      await onScanSuccess(finalToken.trim());
      onClose();
    } catch (err) {
      setFeedback({ error: true, text: err?.message || 'QR Punch failed' });
    } finally {
      setPunching(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <LuQrCode size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                Office Attendance QR Scanner
              </h3>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Scan office screen or punch with live dynamic token
              </p>
            </div>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <LuX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body text-center p-6 space-y-4">
          {/* Branch indicator */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#0B3047] text-xs font-semibold text-[#082B40] dark:text-white border border-[#D2E4EE] dark:border-[#24566B]">
            <LuBuilding2 size={13} className="text-[#00B8B0]" />
            <span>Active Terminal: <strong>{branchName}</strong></span>
          </div>

          {/* Viewfinder / QR Display Area */}
          <div className="qr-scanner-frame relative mx-auto my-2 w-[260px] h-[260px] bg-slate-900/95 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-emerald-500/40 shadow-inner">
            <div className="qr-laser-line animating"></div>
            <div className="scanner-corners corner-tl"></div>
            <div className="scanner-corners corner-tr"></div>
            <div className="scanner-corners corner-bl"></div>
            <div className="scanner-corners corner-br"></div>

            <div className="p-3 text-center flex flex-col items-center justify-center z-10 w-full h-full">
              {loading ? (
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <LuRefreshCw size={36} className="animate-spin text-emerald-400" />
                  <span className="text-xs font-semibold mt-2">Loading Daily QR Code...</span>
                </div>
              ) : qrImage ? (
                <div className="flex flex-col items-center">
                  <img
                    src={qrImage}
                    alt="Active Office QR Code"
                    className="w-44 h-44 object-contain rounded-xl bg-white p-2 shadow-lg"
                  />
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                    <LuShieldCheck size={13} />
                    <span>Live Dynamic QR Valid</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-300">
                  <LuQrCode size={52} className="text-emerald-400 animate-pulse" />
                  <span className="text-xs font-semibold">Active Token Ready</span>
                  <span className="text-[10px] text-slate-400 px-2 font-mono truncate max-w-[200px]">
                    {token || 'OFFICE-AHMEDABAD-LIVE-QR'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Token Code Display / Manual Input */}
          <div className="text-left space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider">
                Office Token String
              </label>
              <button
                type="button"
                onClick={fetchActiveQR}
                className="text-[11px] font-semibold text-[#00B8B0] hover:underline flex items-center gap-1"
              >
                <LuRefreshCw size={11} /> Refresh Token
              </button>
            </div>
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Paste or enter office QR token..."
              className="form-input text-center font-mono text-xs font-bold"
            />
          </div>

          {feedback && (
            <p className="text-xs font-semibold text-rose-500">
              {feedback.text}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer flex items-center justify-between p-4 bg-slate-50 dark:bg-[#061B2C] border-t border-[#D2E4EE] dark:border-[#24566B]">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading || punching || (!manualToken && !token)}
            onClick={() => handlePunch()}
            className="btn-primary flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-md text-xs sm:text-sm"
          >
            <LuZap size={15} />
            <span>{punching ? 'Recording Punch...' : 'Scan & Punch Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRScannerModal;
