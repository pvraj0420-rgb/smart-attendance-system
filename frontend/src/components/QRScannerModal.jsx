import React, { useState, useEffect } from 'react';
import { QrCode, Camera, X, CheckCircle2, RefreshCw, Zap } from 'lucide-react';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [scanning, setScanning] = useState(true);
  const [scannedData, setScannedData] = useState(null);
  const [flashlight, setFlashlight] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setScanning(true);
      setScannedData(null);
      // Simulate automatic camera barcode detection after 2.5 seconds
      const timer = setTimeout(() => {
        const mockQR = JSON.stringify({
          company: 'Smart HRM',
          branch_id: 1,
          timestamp: Date.now(),
          token: 'QR_AUTH_PASS_' + Math.random().toString(36).substring(7),
        });
        setScannedData(mockQR);
        setScanning(false);
      }, 2400);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (scannedData) {
      onScanSuccess(scannedData);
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
                    Align QR code within the frame...
                  </p>
                </div>
              ) : (
                <div style={{ animation: 'popIn 0.3s ease-out' }}>
                  <CheckCircle2 size={72} color="#10b981" />
                  <h4 style={{ color: '#10b981', marginTop: '10px' }}>QR Verified!</h4>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Branch: HQ Tech Park
                  </span>
                </div>
              )}
            </div>
          </div>

          <div
            style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '16px' }}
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
              onClick={() => {
                setScanning(true);
                setScannedData(null);
              }}
            >
              <RefreshCw size={14} /> Rescan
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
            disabled={scanning || !scannedData}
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
