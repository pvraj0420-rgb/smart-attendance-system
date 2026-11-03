import React, { useState, useEffect } from 'react';
import { QrCode, Camera, X, CheckCircle2, RefreshCw, Zap, KeyRound } from 'lucide-react';
import api from '../services/api';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [scanning, setScanning] = useState(true);
  const [scannedData, setScannedData] = useState('');
  const [branchName, setBranchName] = useState('Office Branch');
  const [manualToken, setManualToken] = useState('');
  const [flashlight, setFlashlight] = useState(false);

  const fetchActiveQR = async () => {
    setScanning(true);
    try {
      const res = await api.get('/qr/active');
      const activeList = Array.isArray(res.data?.data) ? res.data.data : [];
      if (activeList.length > 0) {
        const active = activeList[0];
        setScannedData(active.token);
        setManualToken(active.token);
        if (active.branch?.name) {
          setBranchName(active.branch.name);
        }
        setScanning(false);
      } else {
        setScanning(false);
      }
    } catch (err) {
      setScanning(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setScannedData('');
      setManualToken('');
      fetchActiveQR();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const finalToken = scannedData || manualToken;
    if (finalToken.trim()) {
      onScanSuccess(finalToken.trim());
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '440px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Camera size={20} color="var(--primary)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Scan Office QR Code</h3>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '24px 16px' }}>
          {/* Scanner Viewfinder Box */}
          <div className="qr-scanner-frame">
            <div className={`qr-laser-line ${scanning ? 'animating' : ''}`}></div>
            <div className="scanner-corners corner-tl"></div>
            <div className="scanner-corners corner-tr"></div>
            <div className="scanner-corners corner-bl"></div>
            <div className="scanner-corners corner-br"></div>

            <div className="scanner-inner-content">
              {scanning ? (
                <div>
                  <QrCode size={90} className="qr-pulse-icon" />
                  <p style={{ marginTop: '12px', fontSize: '0.82rem', color: '#94a3b8' }}>
                    Scanning camera / fetching active QR code...
                  </p>
                </div>
              ) : scannedData ? (
                <div style={{ animation: 'popIn 0.3s ease-out' }}>
                  <CheckCircle2 size={72} color="#10b981" />
                  <h4 style={{ color: '#10b981', marginTop: '10px' }}>QR Verified!</h4>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Branch: {branchName}
                  </span>
                </div>
              ) : (
                <div>
                  <KeyRound size={72} color="#94a3b8" />
                  <p style={{ marginTop: '10px', fontSize: '0.82rem', color: '#64748b' }}>
                    Enter or paste office QR token below
                  </p>
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: '16px', textAlign: 'left' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              QR Token Code
            </label>
            <input
              type="text"
              className="form-input"
              style={{ marginTop: '4px', textAlign: 'center', letterSpacing: '0.5px', fontSize: '0.85rem' }}
              placeholder="Paste or enter QR token..."
              value={manualToken}
              onChange={(e) => {
                setManualToken(e.target.value);
                setScannedData(e.target.value);
              }}
            />
          </div>

          <div
            style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '14px' }}
          >
            <button
              className="btn-pill-secondary"
              onClick={() => setFlashlight(!flashlight)}
              style={{ background: flashlight ? '#fef08a' : 'var(--bg-input)' }}
            >
              <Zap size={14} color={flashlight ? '#ca8a04' : '#64748b'} /> Flashlight
            </button>
            <button
              className="btn-pill-secondary"
              onClick={fetchActiveQR}
            >
              <RefreshCw size={14} /> Refresh QR
            </button>
          </div>
        </div>

        <div
          className="modal-footer"
          style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}
        >
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={scanning || (!scannedData && !manualToken.trim())}
            onClick={handleConfirm}
          >
            Confirm & Punch
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRScannerModal;
