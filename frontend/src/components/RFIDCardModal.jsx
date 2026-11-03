import React, { useState, useEffect } from 'react';
import { CreditCard, Radio, CheckCircle2, X } from 'lucide-react';

const RFIDCardModal = ({ isOpen, onClose, onPunchSuccess, assignedCardNumber = '' }) => {
  const [cardNumber, setCardNumber] = useState(assignedCardNumber || '');
  const [tapping, setTapping] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (assignedCardNumber) {
      setCardNumber(assignedCardNumber);
    }
  }, [assignedCardNumber]);

  if (!isOpen) return null;

  const handleTap = () => {
    if (!cardNumber.trim()) return;
    setTapping(true);
    setTimeout(() => {
      setTapping(false);
      setSuccess(true);
      setTimeout(() => {
        onPunchSuccess({ rfid_card: cardNumber.trim(), method: 'RFID' });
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
            style={{ cursor: cardNumber.trim() ? 'pointer' : 'default' }}
          >
            <div className="rfid-card-visual">
              <CreditCard size={44} color="#ffffff" />
              <div
                style={{ color: 'white', marginTop: '8px', fontSize: '0.85rem', fontWeight: 700 }}
              >
                {cardNumber.trim() || 'NO BADGE ASSIGNED'}
              </div>
              <div style={{ color: '#93c5fd', fontSize: '0.7rem' }}>SMART HRM NFC BADGE</div>
            </div>
            <div className="rfid-pulse-wave"></div>
          </div>

          <div style={{ marginTop: '16px', textAlign: 'left' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              RFID Badge Number
            </label>
            <input
              type="text"
              className="form-input"
              style={{ marginTop: '4px', textAlign: 'center', letterSpacing: '1px', fontWeight: 600 }}
              placeholder="e.g. RFID-98472-X"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
          </div>

          <p style={{ marginTop: '12px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {tapping
              ? 'Reading RFID badge...'
              : success
                ? 'Badge verified!'
                : cardNumber.trim()
                  ? 'Click card above or tap button below to submit punch'
                  : 'Please enter your RFID badge number or scan physical card'}
          </p>
        </div>

        <div
          className="modal-footer"
          style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}
        >
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={tapping || success || !cardNumber.trim()} onClick={handleTap}>
            {success ? 'Verified ✓' : tapping ? 'Scanning...' : 'Tap Badge Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RFIDCardModal;
