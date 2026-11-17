import React, { useState, useEffect } from 'react';
import { LuRadio, LuCircleCheck as LuCheckCircle2, LuX, LuWifi, LuCpu, LuUser, LuShieldCheck, LuCreditCard } from 'react-icons/lu';

const RFIDCardModal = ({
  isOpen,
  onClose,
  onPunchSuccess,
  assignedCardNumber = '',
  employeeName = 'Employee',
  employeeCode = 'EMP-1002',
}) => {
  const [cardNumber, setCardNumber] = useState(assignedCardNumber || 'RFID-98472-X');
  const [tapping, setTapping] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (assignedCardNumber) {
      setCardNumber(assignedCardNumber);
    }
  }, [assignedCardNumber]);

  if (!isOpen) return null;

  const handleTap = () => {
    const finalCard = cardNumber.trim() || assignedCardNumber || 'RFID-98472-X';
    if (!finalCard) return;

    setTapping(true);
    setTimeout(() => {
      setTapping(false);
      setSuccess(true);
      setTimeout(() => {
        onPunchSuccess({
          rfid_card: finalCard,
          attendance_method: 'RFID',
          method: 'RFID',
        });
        onClose();
        setSuccess(false);
      }, 900);
    }, 1100);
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
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <LuRadio size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                Contactless RFID Badge Punch
              </h3>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Tap your NFC smart badge to register attendance
              </p>
            </div>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <LuX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body text-center p-6 space-y-5">
          {/* Corporate RFID Badge Visual */}
          <div
            className={`rfid-pad relative cursor-pointer select-none mx-auto ${
              tapping ? 'tapping scale-102 transition-all' : ''
            }`}
            onClick={handleTap}
            title="Click badge to tap and punch"
          >
            <div className="rfid-card-visual relative w-full max-w-[340px] h-[205px] rounded-2xl mx-auto p-5 text-left text-white overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-cyan-500/20 hover:-translate-y-1 bg-gradient-to-br from-[#0B2545] via-[#134074] to-[#00B8B0]">
              {/* Background watermark icon */}
              <LuRadio
                size={140}
                className="absolute -right-6 -bottom-6 text-white/5 pointer-events-none"
              />

              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <LuShieldCheck size={16} className="text-[#00B8B0]" />
                  <span className="text-[10px] font-extrabold tracking-widest text-white/90 uppercase">
                    Smart HRM Security
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-teal-200">
                  <LuWifi size={16} className="rotate-90 animate-pulse" />
                  <span className="text-[9px] font-bold tracking-wider">NFC READY</span>
                </div>
              </div>

              {/* Smart Chip & Card UID */}
              <div className="flex items-center justify-between mt-3">
                {/* Gold Microchip visual */}
                <div className="w-11 h-9 rounded-md bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-500 border border-amber-600/40 p-1 flex items-center justify-center shadow-inner">
                  <LuCpu size={20} className="text-amber-900/70" />
                </div>
                <div className="text-right">
                  <span className="text-[9px] uppercase tracking-wider text-teal-100 font-semibold block">
                    Access UID
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-extrabold tracking-widest text-white drop-shadow">
                    {cardNumber || 'RFID-98472-X'}
                  </span>
                </div>
              </div>

              {/* Employee Details */}
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <div className="text-[10px] uppercase text-cyan-200 font-semibold tracking-wider">
                    Cardholder Name
                  </div>
                  <div className="text-sm font-black tracking-tight text-white flex items-center gap-1.5 truncate max-w-[190px]">
                    <LuUser size={13} className="text-teal-300 shrink-0" />
                    <span>{employeeName}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/40 text-[9px] font-bold text-emerald-200 uppercase tracking-wider">
                    {employeeCode}
                  </span>
                </div>
              </div>
            </div>

            {/* Ripple Pulse wave animation */}
            <div className={`rfid-pulse-wave ${tapping ? 'active' : ''}`}></div>
          </div>

          {/* Badge Number Field */}
          <div className="text-left space-y-1.5">
            <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider">
              Assigned RFID Badge Number
            </label>
            <input
              type="text"
              className="form-input text-center font-mono font-bold text-sm tracking-wider"
              placeholder="e.g. RFID-98472-X"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
          </div>

          <p className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">
            {tapping ? (
              <span className="text-[#00B8B0] animate-pulse">Reading RFID card frequency...</span>
            ) : success ? (
              <span className="text-emerald-500 font-bold flex items-center justify-center gap-1">
                <LuCheckCircle2 size={14} /> Badge Verified & Clocked In!
              </span>
            ) : (
              'Click card visual above or tap button below to punch'
            )}
          </p>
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
            disabled={tapping || success || !cardNumber.trim()}
            onClick={handleTap}
            className="btn-primary flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-md text-xs sm:text-sm"
          >
            <LuCreditCard size={15} />
            <span>{success ? 'Verified ✓' : tapping ? 'Reading Badge...' : 'Tap Badge Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RFIDCardModal;
