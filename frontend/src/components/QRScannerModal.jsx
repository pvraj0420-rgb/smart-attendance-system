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
  LuUpload,
  LuClipboard,
  LuCopy,
  LuDownload,
  LuCheck,
  LuCircleAlert as LuAlertCircle,
  LuTimer,
  LuClock,
} from 'react-icons/lu';
import api from '../services/api';

/**
 * Draggable Floating Smart Attendance QR Scanner & Generator Window
 * Supports:
 * 1. Camera Scanning (Live preview & BarcodeDetector auto-detect)
 * 2. QR Image Upload (File picker & local decoding)
 * 3. Copy/Paste QR Image (Ctrl+V paste event & clipboard image decoding)
 * 4. Office QR Generator with Live 10-Minute Countdown Timer & Strict Expiration Enforcement
 * 5. Floating window dragging, viewport boundary clamping, minimize, restore, and close
 */
const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  // Primary Tabs: 'scan' (3-way scanner) vs 'generator' (office QR tools)
  const [activeTab, setActiveTab] = useState('scan');
  // Scanning Sub-options: 'camera', 'upload', 'paste'
  const [scanOption, setScanOption] = useState('camera');

  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [branchName, setBranchName] = useState('Office Branch');
  const [generatedAt, setGeneratedAt] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(600);
  const [isExpired, setIsExpired] = useState(false);

  const [manualToken, setManualToken] = useState('');
  const [punching, setPunching] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [copiedToast, setCopiedToast] = useState(false);

  // Floating Window & Drag States
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Camera States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Uploaded / Pasted Image Preview State
  const [previewImage, setPreviewImage] = useState(null);

  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const fileInputRef = useRef(null);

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

  // Start camera preview safely
  const startCamera = async () => {
    if (streamRef.current) return; // Prevent duplicate active streams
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
    } catch (err) {
      console.warn('Camera initialization notice:', err.name, err.message);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access denied. Please allow permissions or use Upload/Paste options.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera hardware detected. Switched to Image Upload or Office QR mode.');
      } else {
        setCameraError('Camera unavailable. Switched to Image Upload or Office QR mode.');
      }
      setCameraActive(false);
    }
  };

  // Helper to decode a QR code from an Image file or Blob
  const decodeImageFileOrBlob = async (blob) => {
    if (!blob) return null;

    // 1. Try native BarcodeDetector API
    if ('BarcodeDetector' in window) {
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const bitmap = await createImageBitmap(blob);
        const barcodes = await detector.detect(bitmap);
        if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
          return barcodes[0].rawValue.trim();
        }
      } catch (err) {
        console.warn('BarcodeDetector decode attempt error:', err);
      }
    }

    // 2. Fallback via Image element loading
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        setPreviewImage(dataUrl);

        if ('BarcodeDetector' in window) {
          const img = new Image();
          img.onload = async () => {
            try {
              const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
              const barcodes = await detector.detect(img);
              if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                resolve(barcodes[0].rawValue.trim());
                return;
              }
            } catch (e) {}
            resolve(null);
          };
          img.onerror = () => resolve(null);
          img.src = dataUrl;
        } else {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  };

  // Helper to parse backend QR item and initialize 10-minute timer state
  const updateQRStateFromItem = (item) => {
    const rawToken = item.token || item.qr_token || '';
    setToken(rawToken);
    setManualToken(rawToken);
    if (item.qr_image) {
      setQrImage(item.qr_image);
    }
    if (item.branch?.name) {
      setBranchName(item.branch.name);
    } else if (item.branch_name) {
      setBranchName(item.branch_name);
    }

    const gen = item.generated_at
      ? new Date(item.generated_at)
      : item.created_at
      ? new Date(item.created_at)
      : new Date();
    setGeneratedAt(gen);

    let exp = null;
    if (item.expires_at) {
      exp = new Date(item.expires_at);
    } else {
      exp = new Date(gen.getTime() + 10 * 60 * 1000); // 10 minutes default
    }
    setExpiresAt(exp);

    const diffSec = Math.max(0, Math.floor((exp.getTime() - Date.now()) / 1000));
    setRemainingSeconds(diffSec);
    setIsExpired(diffSec <= 0);
  };

  // Fetch active QR code from backend
  const fetchActiveQR = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.get('/qr/active');
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      if (list.length > 0) {
        updateQRStateFromItem(list[0]);
      }
    } catch (err) {
      console.error('Failed to fetch active QR token', err);
      setFeedback({ error: true, text: 'Unable to reach QR service. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Generate a brand new 10-minute QR code with immediate countdown reset
  const handleGenerateNewQR = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.post('/qr/generate');
      const data = res.data?.data;
      if (data) {
        updateQRStateFromItem(data);
        setFeedback({ error: false, text: 'Fresh 10-minute QR Code generated successfully!' });
      } else {
        await fetchActiveQR();
      }
    } catch (err) {
      console.error('Failed to generate new QR token', err);
      setFeedback({
        error: true,
        text: err?.response?.data?.message || 'Failed to generate new QR code. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Live countdown timer ticking every second
  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const now = Date.now();
      const expMs = expiresAt.getTime();
      const diffSec = Math.max(0, Math.floor((expMs - now) / 1000));
      setRemainingSeconds(diffSec);
      if (diffSec <= 0) {
        setIsExpired(true);
      } else {
        setIsExpired(false);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const formatCountdown = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatClockTime = (dateObj) => {
    if (!dateObj) return '--:--:--';
    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  // Center window on initial open and handle camera startup
  useEffect(() => {
    if (isOpen) {
      setToken('');
      setManualToken('');
      setQrImage('');
      setFeedback(null);
      setIsMinimized(false);
      setPreviewImage(null);
      fetchActiveQR();

      if (activeTab === 'scan' && scanOption === 'camera') {
        startCamera();
      }

      // Compute initial centered position
      const defaultW = Math.min(440, window.innerWidth - 24);
      const defaultH = 620;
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

  // Handle activeTab and scanOption switches
  useEffect(() => {
    if (isOpen && activeTab === 'scan' && scanOption === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
  }, [activeTab, scanOption, isOpen]);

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
        const modalW = windowRef.current ? windowRef.current.offsetWidth : 440;
        const modalH = windowRef.current ? windowRef.current.offsetHeight : 580;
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

  // Continuous Barcode / QR Detection loop when camera is active
  useEffect(() => {
    let active = true;
    if (isOpen && cameraActive && !isMinimized && activeTab === 'scan' && scanOption === 'camera' && 'BarcodeDetector' in window) {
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
                  setFeedback({ error: false, text: `QR Code detected via Camera: ${detected}` });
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
  }, [isOpen, cameraActive, isMinimized, activeTab, scanOption]);

  // Global Clipboard Image Paste Handler (Ctrl+V)
  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalPaste = async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          e.preventDefault();
          const blob = items[i].getAsFile();
          if (blob) {
            setActiveTab('scan');
            setScanOption('paste');
            setFeedback({ error: false, text: 'Decoding pasted QR image from clipboard...' });
            const decodedToken = await decodeImageFileOrBlob(blob);
            if (decodedToken) {
              setManualToken(decodedToken);
              setFeedback({ error: false, text: `QR Code Decoded from Clipboard: ${decodedToken}` });
              handlePunch(decodedToken);
            } else {
              setFeedback({
                error: true,
                text: 'Could not decode a valid QR code from pasted image. Please ensure the QR is clear.',
              });
            }
            return;
          }
        }
      }

      // Check if text token was pasted while in paste mode
      if (scanOption === 'paste') {
        const text = e.clipboardData?.getData('text');
        if (text && text.trim()) {
          setManualToken(text.trim());
          setFeedback({ error: false, text: `Pasted token: ${text.trim()}` });
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [isOpen, scanOption]);

  // File Upload Handler (Image File Picker)
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback({ error: false, text: `Decoding QR from ${file.name}...` });
    const decodedToken = await decodeImageFileOrBlob(file);
    if (decodedToken) {
      setManualToken(decodedToken);
      setFeedback({ error: false, text: `QR Code detected from image: ${decodedToken}` });
      handlePunch(decodedToken);
    } else {
      setFeedback({
        error: true,
        text: 'Could not detect a valid QR code in the uploaded image. Please try a clearer QR photo.',
      });
    }
  };

  // Clipboard Paste Button Trigger
  const handlePasteFromClipboard = async () => {
    setFeedback({ error: false, text: 'Reading clipboard content...' });
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          for (const type of item.types) {
            if (type.startsWith('image/')) {
              const blob = await item.getType(type);
              const decodedToken = await decodeImageFileOrBlob(blob);
              if (decodedToken) {
                setManualToken(decodedToken);
                setFeedback({ error: false, text: `Decoded token: ${decodedToken}` });
                handlePunch(decodedToken);
                return;
              }
            }
          }
        }
      }

      // Fallback to text clipboard read
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setManualToken(text.trim());
        setFeedback({ error: false, text: `Pasted token from clipboard: ${text.trim()}` });
        handlePunch(text.trim());
      } else {
        setFeedback({
          error: true,
          text: 'Clipboard is empty or does not contain a QR image. Press Ctrl+V directly to paste.',
        });
      }
    } catch (err) {
      setFeedback({
        error: true,
        text: 'Direct clipboard read blocked by browser permissions. Use Ctrl+V on keyboard to paste directly.',
      });
    }
  };

  // Copy QR Token & Image
  const handleCopyQR = async () => {
    const textToCopy = token || manualToken || 'OFFICE-AHMEDABAD-LIVE-QR';
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    } catch (err) {
      console.warn('Clipboard writeText failed', err);
    }
  };

  // Download QR Image as PNG
  const handleDownloadQR = () => {
    if (!qrImage) {
      setFeedback({ error: true, text: 'No active QR image available to download.' });
      return;
    }
    const a = document.createElement('a');
    a.href = qrImage;
    a.download = `office-attendance-qr-${branchName.toLowerCase().replace(/\s+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Mouse & Touch Drag Handlers
  const handleDragStart = (e) => {
    if (e.target.closest('button, input, select, a, textarea, label')) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    if (e.type === 'mousedown') {
      e.preventDefault();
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
        moveEvt.preventDefault();
      }
      const curX = moveEvt.touches ? moveEvt.touches[0].clientX : moveEvt.clientX;
      const curY = moveEvt.touches ? moveEvt.touches[0].clientY : moveEvt.clientY;

      const dx = curX - dragRef.current.startX;
      const dy = curY - dragRef.current.startY;

      const modalW = windowRef.current ? windowRef.current.offsetWidth : 440;
      const modalH = windowRef.current ? windowRef.current.offsetHeight : 580;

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

    // Prevent punch if user is punching active office QR and it has expired
    if ((finalToken === token || !overrideToken) && isExpired) {
      setFeedback({
        error: true,
        text: 'This QR code has expired (10-minute validity exceeded). Please click Refresh / New QR to get an active QR code.',
      });
      return;
    }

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
              QR Terminal
            </span>
            <span className="text-[10px] text-[#A9C4D5] font-medium hidden sm:inline">
              ({activeTab === 'scan' ? scanOption.toUpperCase() : 'GENERATOR'})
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

  // --- FULL FLOATING SCANNER & GENERATOR WINDOW ---
  return (
    <>
      {/* Invisible non-blocking drag overlay for continuous mouse capture */}
      {isDragging && (
        <div className="fixed inset-0 z-40 cursor-grabbing select-none pointer-events-auto" />
      )}

      {/* Floating Draggable Window Container */}
      <div
        ref={windowRef}
        className="fixed z-50 w-full max-w-[430px] modal-card shadow-2xl border border-[#D2E4EE] dark:border-[#24566B] bg-white dark:bg-[#082B40] rounded-2xl overflow-hidden flex flex-col"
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
          title="Click and hold to drag window anywhere on screen"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <LuQrCode size={18} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                  Smart Attendance QR Terminal
                </h3>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#00B8B0]/15 text-[#00B8B0] border border-[#00B8B0]/30">
                  Floating
                </span>
              </div>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Drag anywhere • 3-way scanner & generator
              </p>
            </div>
          </div>

          {/* Window Control Buttons */}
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
              title="Minimize Window"
            >
              <LuMinus size={15} />
            </button>
            <button
              type="button"
              className="btn-icon-close p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
              onClick={handleClose}
              title="Close Window"
            >
              <LuX size={17} />
            </button>
          </div>
        </div>

        {/* Dual Mode Tab Selector: [Scan QR] vs [Office QR Generator] */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-[#061B2C] border-b border-[#D2E4EE] dark:border-[#24566B] gap-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('scan')}
            className={`py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'scan'
                ? 'bg-white dark:bg-[#082B40] text-[#00B8B0] dark:text-[#19D8E5] shadow-xs'
                : 'text-slate-500 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LuCamera size={14} />
            <span>Scan QR Code</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className={`py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'generator'
                ? 'bg-white dark:bg-[#082B40] text-[#00B8B0] dark:text-[#19D8E5] shadow-xs'
                : 'text-slate-500 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LuQrCode size={14} />
            <span>Office QR Generator</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="modal-body text-center p-4 sm:p-5 space-y-3.5 overflow-y-auto">
          {/* TAB 1: 3-WAY QR SCANNER */}
          {activeTab === 'scan' && (
            <div className="space-y-3">
              {/* 3 Scanning Option Pills: Camera | Upload | Paste */}
              <div className="flex items-center justify-center bg-slate-100 dark:bg-[#0B3047] p-1 rounded-xl gap-1 text-xs font-semibold border border-[#D2E4EE] dark:border-[#24566B]">
                <button
                  type="button"
                  onClick={() => setScanOption('camera')}
                  className={`flex-1 py-1 px-2 rounded-lg transition flex items-center justify-center gap-1 text-[11px] font-bold ${
                    scanOption === 'camera'
                      ? 'bg-[#00B8B0] text-white shadow-xs'
                      : 'text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LuCamera size={13} />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanOption('upload');
                    stopCamera();
                  }}
                  className={`flex-1 py-1 px-2 rounded-lg transition flex items-center justify-center gap-1 text-[11px] font-bold ${
                    scanOption === 'upload'
                      ? 'bg-[#00B8B0] text-white shadow-xs'
                      : 'text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LuUpload size={13} />
                  <span>Upload Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanOption('paste');
                    stopCamera();
                  }}
                  className={`flex-1 py-1 px-2 rounded-lg transition flex items-center justify-center gap-1 text-[11px] font-bold ${
                    scanOption === 'paste'
                      ? 'bg-[#00B8B0] text-white shadow-xs'
                      : 'text-slate-600 dark:text-[#A9C4D5] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LuClipboard size={13} />
                  <span>Paste (Ctrl+V)</span>
                </button>
              </div>

              {/* OPTION 1: LIVE CAMERA VIEW */}
              {scanOption === 'camera' && (
                <div className="space-y-2">
                  <div className="qr-scanner-frame relative mx-auto w-[250px] h-[250px] bg-slate-900/95 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-emerald-500/40 shadow-inner">
                    <div className="qr-laser-line animating"></div>
                    <div className="scanner-corners corner-tl"></div>
                    <div className="scanner-corners corner-tr"></div>
                    <div className="scanner-corners corner-bl"></div>
                    <div className="scanner-corners corner-br"></div>

                    {cameraActive ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div className="p-4 text-center flex flex-col items-center justify-center text-slate-300">
                        <LuCamera size={44} className="text-[#00B8B0] animate-pulse mb-2" />
                        <span className="text-xs font-bold text-white">Camera Offline</span>
                        <p className="text-[10px] text-slate-400 mt-1 max-w-[180px]">
                          Click Start Camera or allow device camera permissions
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={cameraActive ? stopCamera : startCamera}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold text-[#00B8B0] hover:text-[#009E97] bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 transition"
                    >
                      <LuCamera size={13} />
                      <span>{cameraActive ? 'Stop Camera' : 'Start Live Camera'}</span>
                    </button>
                  </div>

                  {cameraError && (
                    <p className="text-[11px] font-semibold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-lg">
                      {cameraError}
                    </p>
                  )}
                </div>
              )}

              {/* OPTION 2: QR IMAGE FILE UPLOAD */}
              {scanOption === 'upload' && (
                <div className="space-y-2">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="qr-scanner-frame relative mx-auto w-[250px] h-[250px] bg-slate-50 dark:bg-slate-900/95 rounded-2xl flex flex-col items-center justify-center overflow-hidden border-2 border-dashed border-[#00B8B0]/50 hover:border-[#00B8B0] cursor-pointer p-4 transition text-center group"
                    title="Click or drag image file here"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Uploaded QR Code"
                        className="w-40 h-40 object-contain rounded-xl shadow-md p-1 bg-white"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-300">
                        <div className="w-12 h-12 rounded-xl bg-[#00B8B0]/10 flex items-center justify-center text-[#00B8B0] group-hover:scale-110 transition">
                          <LuUpload size={24} />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Select QR Image File
                        </span>
                        <p className="text-[10px] text-slate-400 max-w-[190px]">
                          PNG, JPG, WebP screenshot or photo from device
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold text-[#00B8B0] bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 transition"
                    >
                      <LuUpload size={13} />
                      <span>{previewImage ? 'Choose Different File' : 'Browse Files'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* OPTION 3: COPY / PASTE QR IMAGE (CTRL+V) */}
              {scanOption === 'paste' && (
                <div className="space-y-2">
                  <div
                    className="qr-scanner-frame relative mx-auto w-[250px] h-[250px] bg-slate-50 dark:bg-slate-900/95 rounded-2xl flex flex-col items-center justify-center overflow-hidden border-2 border-dashed border-emerald-500/50 p-4 text-center"
                    tabIndex={0}
                  >
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Pasted QR Code"
                        className="w-40 h-40 object-contain rounded-xl shadow-md p-1 bg-white"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-300">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 animate-pulse">
                          <LuClipboard size={24} />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Clipboard Paste Area
                        </span>
                        <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          Press Ctrl + V
                        </div>
                        <p className="text-[10px] text-slate-400 max-w-[190px]">
                          Copy any QR screenshot/image and paste it anywhere in this window
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handlePasteFromClipboard}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 transition"
                    >
                      <LuClipboard size={13} />
                      <span>Paste from Clipboard</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: OFFICE QR GENERATOR & DISPLAY */}
          {activeTab === 'generator' && (
            <div className="space-y-3">
              {/* Header Info Badges: Active Terminal & Status Badge */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#0B3047] text-[11px] font-semibold text-[#082B40] dark:text-white border border-[#D2E4EE] dark:border-[#24566B] truncate max-w-[200px]">
                  <LuBuilding2 size={13} className="text-[#00B8B0] shrink-0" />
                  <span className="truncate">{branchName}</span>
                </div>

                {/* Status Badge */}
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                    isExpired
                      ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                      : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isExpired ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'
                    }`}
                  />
                  <span>{isExpired ? 'EXPIRED' : 'ACTIVE'}</span>
                </div>
              </div>

              {/* Viewfinder displaying official high-resolution QR image */}
              <div
                className={`qr-scanner-frame relative mx-auto w-[250px] h-[250px] bg-slate-900/95 rounded-2xl flex items-center justify-center overflow-hidden border-2 shadow-inner transition-colors ${
                  isExpired ? 'border-rose-500/60' : 'border-emerald-500/40'
                }`}
              >
                {!isExpired && <div className="qr-laser-line animating"></div>}
                <div className={`scanner-corners corner-tl ${isExpired ? '!border-rose-500' : ''}`}></div>
                <div className={`scanner-corners corner-tr ${isExpired ? '!border-rose-500' : ''}`}></div>
                <div className={`scanner-corners corner-bl ${isExpired ? '!border-rose-500' : ''}`}></div>
                <div className={`scanner-corners corner-br ${isExpired ? '!border-rose-500' : ''}`}></div>

                <div className="p-3 text-center flex flex-col items-center justify-center z-10 w-full h-full">
                  {loading ? (
                    <div className="flex flex-col items-center gap-2 text-slate-300">
                      <LuRefreshCw size={36} className="animate-spin text-emerald-400" />
                      <span className="text-xs font-semibold mt-2">Loading Daily QR Code...</span>
                    </div>
                  ) : qrImage ? (
                    <div className="relative flex flex-col items-center">
                      <img
                        src={qrImage}
                        alt="Active Office Attendance QR Code"
                        className={`w-40 h-40 object-contain rounded-xl bg-white p-2 shadow-lg transition duration-200 ${
                          isExpired ? 'opacity-30 grayscale' : ''
                        }`}
                      />

                      {/* Expired Overlay Banner */}
                      {isExpired ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-2 rounded-xl bg-slate-950/85 text-white animate-fade-in">
                          <LuAlertCircle size={28} className="text-rose-400 mb-1" />
                          <span className="text-xs font-extrabold text-rose-300">
                            QR Code Expired
                          </span>
                          <span className="text-[10px] text-slate-300 text-center leading-tight mt-0.5">
                            10-min validity elapsed
                          </span>
                          <button
                            type="button"
                            onClick={handleGenerateNewQR}
                            className="mt-2 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-lg text-[10px] shadow-sm transition flex items-center gap-1 cursor-pointer"
                          >
                            <LuRefreshCw size={11} /> Generate New QR
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                          <LuShieldCheck size={13} />
                          <span>10-Minute Security Token</span>
                        </div>
                      )}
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

              {/* LIVE 10-MINUTE COUNTDOWN TIMER BOX */}
              <div
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isExpired
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 dark:text-rose-400'
                    : remainingSeconds <= 60
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <LuTimer
                      size={15}
                      className={!isExpired && remainingSeconds <= 60 ? 'animate-bounce' : ''}
                    />
                    <span>
                      {isExpired
                        ? 'Validity Expired'
                        : `Valid for: ${formatCountdown(remainingSeconds)}`}
                    </span>
                  </div>

                  <span className="text-xs font-mono font-extrabold tracking-wider">
                    {isExpired ? '00:00' : formatCountdown(remainingSeconds)}
                  </span>
                </div>

                {/* Progress bar visual indicator */}
                <div className="w-full bg-slate-200 dark:bg-slate-700/60 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      isExpired
                        ? 'bg-rose-500 w-0'
                        : remainingSeconds <= 60
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                    }`}
                    style={{
                      width: isExpired
                        ? '0%'
                        : `${Math.min(100, Math.max(0, (remainingSeconds / 600) * 100))}%`,
                    }}
                  />
                </div>

                {/* Generated & Expiration Timestamp Details */}
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#A9C4D5] mt-1.5 pt-1 border-t border-slate-200/50 dark:border-white/10 font-medium">
                  <span className="flex items-center gap-1">
                    <LuClock size={10} /> Gen: {formatClockTime(generatedAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <LuClock size={10} /> Exp: {formatClockTime(expiresAt)}
                  </span>
                </div>
              </div>

              {/* Generator Actions: Copy QR Token / Download PNG / Generate New QR */}
              <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                <button
                  type="button"
                  onClick={handleCopyQR}
                  disabled={loading || !token}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#00B8B0] bg-[#00B8B0]/10 hover:bg-[#00B8B0]/20 transition disabled:opacity-50 cursor-pointer"
                  title="Copy QR token to clipboard"
                >
                  {copiedToast ? <LuCheck size={13} className="text-emerald-500" /> : <LuCopy size={13} />}
                  <span>{copiedToast ? 'Copied!' : 'Copy Token'}</span>
                </button>

                {qrImage && (
                  <button
                    type="button"
                    onClick={handleDownloadQR}
                    disabled={loading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                    title="Download QR code image as PNG"
                  >
                    <LuDownload size={13} />
                    <span>Download PNG</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleGenerateNewQR}
                  disabled={loading}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 transition cursor-pointer"
                  title="Generate fresh 10-minute QR code"
                >
                  <LuRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                  <span>Refresh / New QR</span>
                </button>
              </div>
            </div>
          )}

          {/* SHARED MANUAL TOKEN INPUT & CONFIRMATION */}
          <div className="text-left space-y-1.5 pt-1 border-t border-slate-100 dark:border-[#24566B]/60">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[#53758A] dark:text-[#A9C4D5] uppercase tracking-wider">
                QR Attendance Token String
              </label>
              <button
                type="button"
                onClick={fetchActiveQR}
                className="text-[11px] font-semibold text-[#00B8B0] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <LuRefreshCw size={11} /> Sync
              </button>
            </div>
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Scanned, pasted, or entered token string..."
              className="form-input text-center font-mono text-xs font-bold"
            />
          </div>

          {/* Feedback Messages */}
          {feedback && (
            <div
              className={`flex items-center justify-center gap-1.5 text-xs font-semibold p-2 rounded-xl animate-pop-in ${
                feedback.error
                  ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                  : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
              }`}
            >
              {feedback.error ? <LuAlertCircle size={14} className="shrink-0" /> : <LuCheck size={14} className="shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer flex items-center justify-between p-3.5 sm:p-4 bg-slate-50 dark:bg-[#061B2C] border-t border-[#D2E4EE] dark:border-[#24566B]">
          <button type="button" className="btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button
            type="button"
            disabled={
              loading ||
              punching ||
              (!manualToken && !token) ||
              (activeTab === 'generator' && isExpired) ||
              (manualToken === token && isExpired)
            }
            onClick={() => handlePunch()}
            className="btn-primary flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-5 rounded-xl shadow-md text-xs sm:text-sm"
          >
            <LuZap size={15} />
            <span>
              {punching
                ? 'Recording Punch...'
                : (activeTab === 'generator' && isExpired) || (manualToken === token && isExpired)
                ? 'QR Expired (Refresh First)'
                : 'Scan & Punch Now'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default QRScannerModal;
