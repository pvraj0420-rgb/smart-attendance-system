import React, { useState, useEffect, useContext } from 'react';
import { LuMapPin, LuNavigation, LuCircleCheck as LuCheckCircle2, LuTriangleAlert as LuAlertTriangle, LuX, LuRefreshCw, LuBuilding2, LuEarth as LuGlobe2, LuBriefcase } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';

const GPSGeofenceModal = ({ isOpen, onClose, branchData, onPunchSuccess }) => {
  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [isAllowed, setIsAllowed] = useState(false);
  const [statusTitle, setStatusTitle] = useState('');
  const [statusDesc, setStatusDesc] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  // Authenticated employee data from MySQL
  const employee = user?.employee || {};
  const rawPolicy = String(employee.attendance_policy || branchData?.attendance_policy || 'OFFICE').toUpperCase().trim();
  const policyType = rawPolicy.includes('ANYWHERE')
    ? 'ANYWHERE'
    : rawPolicy.includes('HYBRID')
      ? 'HYBRID'
      : 'OFFICE';
  const remoteAuthorized = Boolean(employee.remote_allowed !== undefined ? employee.remote_allowed : branchData?.remote_allowed);

  const activeBranch = branchData?.latitude && branchData?.longitude
    ? branchData
    : employee.branch?.latitude && employee.branch?.longitude
      ? employee.branch
      : {
          name: employee.branch?.name || branchData?.name || 'Ahmedabad Headquarters',
          latitude: 23.022505,
          longitude: 72.5713621,
          geofence_radius: 250,
        };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const evaluatePolicyAndGeofence = (userLat, userLng, accuracy) => {
    // 1. India Geographic Boundary (Lat: 6.0° - 38.0° N, Lng: 68.0° - 98.0° E)
    const isInsideIndia = userLat >= 6.0 && userLat <= 38.0 && userLng >= 68.0 && userLng <= 98.0;

    // 2. Office Distance
    const bLat = Number(activeBranch.latitude);
    const bLng = Number(activeBranch.longitude);
    const radius = Number(activeBranch.geofence_radius) || 250;

    let dist = 0;
    let inside = false;
    if (bLat && bLng) {
      dist = calculateDistance(userLat, userLng, bLat, bLng);
      inside = dist <= radius;
    } else {
      inside = true;
    }

    setDistance(dist);
    setIsInsideGeofence(inside);

    // 3. Evaluate based on Employee's Assigned Policy
    if (policyType === 'ANYWHERE') {
      if (!isInsideIndia) {
        setIsAllowed(false);
        setStatusTitle('Outside Indian Territory');
        setStatusDesc('Anywhere in India policy allows attendance only within Indian territory.');
      } else {
        setIsAllowed(true);
        setStatusTitle('Location Verified (Anywhere in India)');
        setStatusDesc(`GPS signal valid within India. Accuracy: ±${accuracy}m`);
      }
    } else if (policyType === 'OFFICE') {
      if (inside) {
        setIsAllowed(true);
        setStatusTitle('Within Office Geofence');
        setStatusDesc(`Distance: ~${dist}m away from ${activeBranch.name} (Allowed: ${radius}m)`);
      } else {
        setIsAllowed(false);
        setStatusTitle('Outside Office Geofence');
        setStatusDesc(`You are ${dist}m away from ${activeBranch.name} (Allowed: ${radius}m). Office policy requires on-site attendance.`);
      }
    } else if (policyType === 'HYBRID') {
      if (inside) {
        setIsAllowed(true);
        setStatusTitle('Within Office Geofence (Hybrid)');
        setStatusDesc(`Distance: ~${dist}m away from ${activeBranch.name} (Office Punch)`);
      } else if (remoteAuthorized) {
        if (!isInsideIndia) {
          setIsAllowed(false);
          setStatusTitle('Outside Indian Territory');
          setStatusDesc('Remote attendance is only permitted within Indian territory.');
        } else {
          setIsAllowed(true);
          setStatusTitle('Approved Remote / Field Punch');
          setStatusDesc(`Remote attendance authorized by HR in MySQL (~${dist}m away from office).`);
        }
      } else {
        setIsAllowed(false);
        setStatusTitle('Remote Authorization Required');
        setStatusDesc(`You are ${dist}m away from the office and do not have an approved remote/field authorization in MySQL.`);
      }
    }
  };

  const fetchLocation = () => {
    setLoading(true);
    setErrorMsg(null);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLat = pos.coords.latitude;
          const userLng = pos.coords.longitude;
          const accuracy = Math.round(pos.coords.accuracy || 10);
          const loc = {
            latitude: userLat,
            longitude: userLng,
            accuracy,
          };
          setLocation(loc);
          evaluatePolicyAndGeofence(userLat, userLng, accuracy);
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          setIsAllowed(false);
          setErrorMsg(err.message || 'Location permission denied. Please allow GPS access in your browser.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLoading(false);
      setIsAllowed(false);
      setErrorMsg('Geolocation is not supported by your current browser.');
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLocation();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirmPunch = () => {
    if (!isAllowed || !location) return;
    onPunchSuccess({
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      attendance_method: 'gps',
      method: 'gps',
    });
    onClose();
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
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-[#00B8B0]">
              <LuMapPin size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                Automatic GPS Attendance
              </h3>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Policy-driven automatic location verification
              </p>
            </div>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <LuX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body text-center p-6 space-y-4">
          {/* Radar animation */}
          <div className="gps-radar-container relative w-32 h-32 mx-auto flex items-center justify-center">
            <div className={`radar-ring ring-1 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-2 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-3 ${loading ? 'pulsing' : ''}`}></div>
            <div className="radar-center-pin w-10 h-10 rounded-full bg-[#00B8B0] text-white flex items-center justify-center shadow-lg shadow-teal-500/40 z-10">
              <LuNavigation size={20} className={loading ? 'spinning-needle animate-spin' : ''} />
            </div>
          </div>

          {/* Policy & Branch Details */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/40 text-[#00B8B0] border border-teal-200 dark:border-teal-800">
              {policyType === 'ANYWHERE' ? (
                <>
                  <LuGlobe2 size={13} />
                  <span>Assigned Policy: Anywhere in India</span>
                </>
              ) : policyType === 'HYBRID' ? (
                <>
                  <LuBriefcase size={13} />
                  <span>Assigned Policy: Hybrid Attendance</span>
                </>
              ) : (
                <>
                  <LuBuilding2 size={13} />
                  <span>Assigned Policy: Office Location</span>
                </>
              )}
            </div>

            <h4 className="text-base font-extrabold text-[#082B40] dark:text-white pt-1">
              {activeBranch.name}
            </h4>
            {policyType !== 'ANYWHERE' && (
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
                Assigned Geofence Radius: <strong>{activeBranch.geofence_radius || 250}m</strong>
              </p>
            )}
          </div>

          {/* Verification Status Card */}
          <div
            className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
              isAllowed && !errorMsg
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
            }`}
          >
            {isAllowed && !errorMsg ? (
              <LuCheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <LuAlertTriangle size={22} className="text-rose-500 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div
                className={`text-xs sm:text-sm font-bold ${
                  isAllowed && !errorMsg
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-rose-800 dark:text-rose-300'
                }`}
              >
                {loading
                  ? 'Acquiring GPS Signal...'
                  : errorMsg
                    ? 'GPS Error'
                    : statusTitle}
              </div>
              <div
                className={`text-xs mt-0.5 font-medium ${
                  isAllowed && !errorMsg
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {loading
                  ? 'Verifying coordinates with policy...'
                  : errorMsg
                    ? errorMsg
                    : statusDesc}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer flex items-center justify-between p-4 bg-slate-50 dark:bg-[#061B2C] border-t border-[#D2E4EE] dark:border-[#24566B]">
          <button
            type="button"
            className="btn-secondary flex items-center gap-1.5"
            onClick={fetchLocation}
            disabled={loading}
          >
            <LuRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh GPS</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={loading || !isAllowed || Boolean(errorMsg) || !location}
              onClick={handleConfirmPunch}
            >
              Confirm Punch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GPSGeofenceModal;
