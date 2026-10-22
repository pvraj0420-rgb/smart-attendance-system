import React, { useState } from 'react';
import { CreditCard, Radio, CheckCircle2, X } from 'lucide-react';

const RFIDCardModal = ({ isOpen, onClose, onPunchSuccess }) => {
  const [cardNumber, setCardNumber] = useState('RFID-1002-DEV');
  const [tapping, setTapping] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleTap = () => {
    setTapping(true);
    setTimeout(() => {
      setTapping(false);
      setSuccess(true);
      setTimeout(() => {
        onPunchSuccess({ rfid_card: cardNumber, method: 'RFID' });
        onClose();
        setSuccess(false);
      }, 1000);
    }, 1200);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '420px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={20} color="var(--primary)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>RFID Badge Clock-In</h3>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '24px 16px' }}>
          {/* Animated RFID Reader Pad */}
          <div
            className={`rfid-pad ${tapping ? 'tapping' : ''}`}
            onClick={handleTap}
            style={{ cursor: 'pointer' }}
          >
            <div className="rfid-card-visual">
              <CreditCard size={44} color="#ffffff" />
              <div
                style={{ color: 'white', marginTop: '8px', fontSize: '0.85rem', fontWeight: 700 }}
              >
                {cardNumber}
              </div>
              <div style={{ color: '#93c5fd', fontSize: '0.7rem' }}>SMART HRM NFC BADGE</div>
            </div>
            <div className="rfid-pulse-wave"></div>
          </div>

          <p style={{ marginTop: '16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {tapping
              ? 'Reading RFID badge...'
              : success
                ? 'Badge verified!'
                : 'Click card above or button below to simulate physical badge tap'}
          </p>
        </div>

        <div
          className="modal-footer"
          style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}
        >
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={tapping || success} onClick={handleTap}>
            {success ? 'Verified ✓' : tapping ? 'Scanning...' : 'Tap Badge Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RFIDCardModal;
