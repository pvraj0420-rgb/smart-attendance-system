import React, { useState, useEffect, useRef } from 'react';
import {
  LuQrCode,
  LuX,
  LuRefreshCw,
  LuBuilding2,
  LuShieldCheck,
  LuZap,
  LuMinus,
  LuMaximize2,
  LuCamera,
  LuGripHorizontal,
} from 'react-icons/lu';
import api from '../services/api';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [branchName, setBranchName] = useState('Office Branch');
  const [manualToken, setManualToken] = useState('');
  const [punching, setPunching] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Floating Window & Drag States
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Camera & QR Detection States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMode, setCameraMode] = useState('code'); // 'code' (default office QR) or 'camera'
  const [cameraError, setCameraError] = useState(null);

  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);

  // Stop camera tracks cleanly
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  };

  // Start camera preview
  const startCamera = async () => {
    if (streamRef.current) return; // Prevent duplicate active camera streams
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported on this browser');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setCameraMode('camera');
    } catch (err) {
      console.warn('Camera initialization notice:', err.name, err.message);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access denied. Switched to active office QR mode.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera hardware detected. Switched to active office QR mode.');
      } else {
        setCameraError('Camera unavailable. Switched to active office QR mode.');
      }
      setCameraActive(false);
      setCameraMode('code');
    }
  };

  const toggleCameraMode = () => {
    if (cameraMode === 'camera') {
      stopCamera();
      setCameraMode('code');
    } else {
      startCamera();
    }
  };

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

  // Center window on initial open
  useEffect(() => {
    if (isOpen) {
      setToken('');
      setManualToken('');
      setQrImage('');
      setFeedback(null);
      setIsMinimized(false);
      fetchActiveQR();

      // Compute initial centered position
      const defaultW = Math.min(420, window.innerWidth - 24);
      const defaultH = 580;
      const initX = Math.max(12, Math.round((window.innerWidth - defaultW) / 2));
      const initY = Math.max(16, Math.round((window.innerHeight - defaultH) / 2));
      setPosition({ x: initX, y: initY });
    } else {
      stopCamera();
    }
  }, [isOpen]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Viewport resize boundary clamping
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        const modalW = windowRef.current ? windowRef.current.offsetWidth : 420;
        const modalH = windowRef.current ? windowRef.current.offsetHeight : 540;
        const maxX = Math.max(8, window.innerWidth - modalW - 8);
        const maxY = Math.max(8, window.innerHeight - modalH - 8);
        return {
          x: Math.min(Math.max(8, prev.x), maxX),
          y: Math.min(Math.max(8, prev.y), maxY),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Real-time Barcode / QR Detection loop when camera is active
  useEffect(() => {
    let active = true;
    if (isOpen && cameraActive && !isMinimized && 'BarcodeDetector' in window) {
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const scanFrame = async () => {
          if (!active || !videoRef.current || !cameraActive) return;
          if (videoRef.current.readyState >= 2) {
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                const detected = barcodes[0].rawValue.trim();
                if (detected) {
                  setManualToken(detected);
                  handlePunch(detected);
                  return;
                }
              }
            } catch (e) {}
          }
          if (active) {
            animFrameRef.current = requestAnimationFrame(scanFrame);
          }
        };
        animFrameRef.current = requestAnimationFrame(scanFrame);
      } catch (e) {}
    }
    return () => {
      active = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isOpen, cameraActive, isMinimized]);

  // Mouse & Touch Drag Handlers
  const handleDragStart = (e) => {
    // Prevent dragging when clicking buttons, inputs, links, or close icon
    if (e.target.closest('button, input, select, a, textarea')) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    if (e.type === 'mousedown') {
      e.preventDefault(); // Prevent accidental text selection
    }

    dragRef.current = {
      startX: clientX,
      startY: clientY,
      origX: position.x,
      origY: position.y,
    };
    setIsDragging(true);

    const handleMove = (moveEvt) => {
      if (!dragRef.current) return;
      if (moveEvt.cancelable && moveEvt.type === 'touchmove') {
        moveEvt.preventDefault(); // Stop mobile scrolling during drag
      }
      const curX = moveEvt.touches ? moveEvt.touches[0].clientX : moveEvt.clientX;
      const curY = moveEvt.touches ? moveEvt.touches[0].clientY : moveEvt.clientY;

      const dx = curX - dragRef.current.startX;
      const dy = curY - dragRef.current.startY;

      const modalW = windowRef.current ? windowRef.current.offsetWidth : 420;
      const modalH = windowRef.current ? windowRef.current.offsetHeight : 540;

      // Keep window within visible browser viewport
      const minX = 8;
      const maxX = Math.max(8, window.innerWidth - modalW - 8);
      const minY = 8;
      const maxY = Math.max(8, window.innerHeight - modalH - 8);

      const clampedX = Math.min(Math.max(minX, dragRef.current.origX + dx), maxX);
      const clampedY = Math.min(Math.max(minY, dragRef.current.origY + dy), maxY);

      setPosition({ x: clampedX, y: clampedY });
    };

    const handleEnd = () => {
      dragRef.current = null;
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  const handlePunch = async (overrideToken) => {
    const finalToken = overrideToken || manualToken || token;
    if (!finalToken.trim()) return;

    setPunching(true);
    try {
      await onScanSuccess(finalToken.trim());
      handleClose();
    } catch (err) {
      setFeedback({ error: true, text: err?.message || 'QR Punch failed' });
    } finally {
      setPunching(false);
    }
  };

  // --- MINIMIZED FLOATING STATE ---
  if (isMinimized) {
    return (
      <>
        {isDragging && (
          <div className="fixed inset-0 z-40 cursor-grabbing select-none pointer-events-auto" />
        )}
        <div
          ref={windowRef}
          className="fixed z-50 flex items-center justify-between gap-3 px-4 py-2.5 bg-[#082B40] dark:bg-[#061B2C] text-white rounded-2xl shadow-2xl border border-[#24566B] select-none cursor-grab active:cursor-grabbing transition-shadow hover:shadow-cyan-500/20"
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            touchAction: 'none',
          }}
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          title="Drag to reposition • Click maximize to restore"
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <LuQrCode size={16} className="text-[#00B8B0]" />
            <span className="text-xs font-bold tracking-tight text-white">
              QR Scanner
            </span>
            <span className="text-[10px] text-[#A9C4D5] font-medium hidden sm:inline">
              ({branchName})
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="p-1.5 rounded-lg text-[#A9C4D5] hover:text-white hover:bg-white/10 transition"
              title="Restore Scanner Window"
            >
              <LuMaximize2 size={14} />
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg text-[#A9C4D5] hover:text-rose-400 hover:bg-rose-500/20 transition"
              title="Close Scanner"
            >
              <LuX size={15} />
            </button>
          </div>
        </div>
      </>
    );
  }

  // --- FULL FLOATING SCANNER WINDOW ---
  return (
    <>
      {/* Invisible non-blocking drag overlay to ensure smooth mouse tracking */}
      {isDragging && (
        <div className="fixed inset-0 z-40 cursor-grabbing select-none pointer-events-auto" />
      )}

      {/* Floating Draggable Window */}
      <div
        ref={windowRef}
        className="fixed z-50 w-full max-w-md modal-card shadow-2xl border border-[#D2E4EE] dark:border-[#24566B] bg-white dark:bg-[#082B40] rounded-2xl overflow-hidden flex flex-col"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          maxHeight: 'calc(100vh - 32px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Draggable Header Title Bar */}
        <div
          className={`modal-header flex items-center justify-between px-4 sm:px-5 py-3 select-none border-b border-[#D2E4EE] dark:border-[#24566B] bg-gradient-to-r from-slate-50 via-slate-100 to-white dark:from-[#061B2C] dark:via-[#082B40] dark:to-[#0B3047] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ touchAction: 'none' }}
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          title="Click and hold to drag scanner window anywhere"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <LuQrCode size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                  Office Attendance QR Scanner
                </h3>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#00B8B0]/15 text-[#00B8B0] border border-[#00B8B0]/30">
                  Floating
                </span>
              </div>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Drag anywhere • Scan office screen or live token
              </p>
            </div>
          </div>

          {/* Window Control Buttons: Drag Handle, Minimize, Close */}
          <div className="flex items-center gap-1">
            <div
              className="text-slate-400 dark:text-slate-500 p-1 hidden sm:block"
              title="Drag handle"
            >
              <LuGripHorizontal size={16} />
            </div>
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition"
              title="Minimize Scanner Window"
            >
              <LuMinus size={15} />
            </button>
            <button
              type="button"
              className="btn-icon-close p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
              onClick={handleClose}
              title="Close Scanner Window"
            >
              <LuX size={17} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body text-center p-5 sm:p-6 space-y-3.5 overflow-y-auto">
          {/* Branch indicator */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#0B3047] text-xs font-semibold text-[#082B40] dark:text-white border border-[#D2E4EE] dark:border-[#24566B]">
            <LuBuilding2 size={13} className="text-[#00B8B0]" />
            <span>
              Active Terminal: <strong>{branchName}</strong>
            </span>
          </div>

          {/* Viewfinder / QR Display Area */}
          <div className="qr-scanner-frame relative mx-auto my-1 w-[260px] h-[260px] bg-slate-900/95 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-emerald-500/40 shadow-inner">
            <div className="qr-laser-line animating"></div>
            <div className="scanner-corners corner-tl"></div>
            <div className="scanner-corners corner-tr"></div>
            <div className="scanner-corners corner-bl"></div>
            <div className="scanner-corners corner-br"></div>

            {/* Video Preview when camera is active */}
            {cameraMode === 'camera' && cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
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
            )}
          </div>

          {/* Viewfinder Mode Toggle (Camera vs Office QR Display) */}
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={toggleCameraMode}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold text-[#00B8B0] hover:text-[#009E97] bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 transition"
              title="Toggle camera scanning mode"
            >
              <LuCamera size={13} />
              <span>
                {cameraMode === 'camera' ? 'Show Office QR Display' : 'Use Live Camera'}
              </span>
            </button>
          </div>

          {/* Camera Error / Warning Notice */}
          {cameraError && (
            <p className="text-[11px] font-semibold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg">
              {cameraError}
            </p>
          )}

          {/* Token Code Display / Manual Input */}
          <div className="text-left space-y-1.5 pt-0.5">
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
            <p className="text-xs font-semibold text-rose-500">{feedback.text}</p>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer flex items-center justify-between p-4 bg-slate-50 dark:bg-[#061B2C] border-t border-[#D2E4EE] dark:border-[#24566B]">
          <button type="button" className="btn-secondary" onClick={handleClose}>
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
    </>
  );
};

export default QRScannerModal;
