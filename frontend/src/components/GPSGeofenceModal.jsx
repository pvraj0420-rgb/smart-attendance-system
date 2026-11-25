import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { LuMapPin, LuNavigation, LuCircleCheck as LuCheckCircle2, LuTriangleAlert as LuAlertTriangle, LuX, LuRefreshCw, LuBuilding2, LuEarth as LuGlobe2, LuBriefcase } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';

// High-fidelity geographic polygon boundary for the Republic of India (28 states & 8 UTs)
const INDIA_MAINLAND_POLYGON = [
  [37.1, 74.5], [37.3, 75.0], [36.0, 77.0], [35.5, 78.0], [34.5, 79.3],
  [32.8, 79.0], [31.5, 79.5], [30.5, 81.0], [29.8, 80.6], [28.8, 80.1],
  [28.1, 80.8], [27.5, 82.2], [27.2, 83.8], [26.8, 85.0], [26.4, 87.2],
  [26.6, 88.1], [27.2, 88.1], [28.1, 88.6], [27.8, 88.9], [27.1, 88.9],
  [26.8, 89.8], [27.0, 91.5], [27.8, 91.7], [28.6, 94.0], [29.4, 95.0],
  [28.2, 97.4], [27.0, 96.5], [25.5, 95.2], [24.0, 94.5], [22.0, 93.3],
  [21.8, 92.5], [22.8, 91.8], [23.0, 91.2], [24.0, 91.15], [24.4, 92.2],
  [24.7, 92.6], [25.0, 92.8], [25.18, 92.0], [25.15, 90.5], [25.2, 89.8],
  [25.8, 89.8], [26.4, 89.0], [25.8, 88.5], [24.0, 88.6], [22.5, 89.0],
  [21.6, 87.5], [19.8, 86.0], [18.0, 84.0], [16.0, 81.2], [14.0, 80.2],
  [13.0, 80.3], [10.5, 79.9], [9.3, 79.3], [8.08, 77.55], [8.4, 76.9],
  [10.0, 75.9], [12.0, 75.1], [14.5, 74.3], [16.0, 73.4], [19.0, 72.8],
  [20.5, 72.7], [20.8, 70.8], [20.8, 69.5], [22.3, 68.9], [23.0, 68.1],
  [23.8, 68.2], [24.5, 71.0], [26.0, 70.2], [28.0, 70.5], [29.0, 71.5],
  [30.0, 73.8], [30.8, 74.3], [31.6, 74.6], [32.2, 74.8], [32.8, 74.7],
  [34.0, 74.1], [35.5, 74.3], [37.1, 74.5]
];

// Point-in-polygon ray casting algorithm
const pointInPolygon = (lat, lng, polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][1], yi = polygon[i][0];
    const xj = polygon[j][1], yj = polygon[j][0];
    const intersect = ((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};

// Validate whether coordinates fall reliably within Indian territory (mainland or islands)
const isInsideIndia = (lat, lng) => {
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) return false;
  // Bounding box pre-filter (Lat: 6.0° - 38.0° N, Lng: 68.0° - 98.0° E)
  if (lat < 6.0 || lat > 38.0 || lng < 68.0 || lng > 98.0) return false;
  // Andaman & Nicobar Islands (Lat: 6.5° - 14.0° N, Lng: 92.0° - 94.5° E)
  if (lat >= 6.5 && lat <= 14.0 && lng >= 92.0 && lng <= 94.5) return true;
  // Lakshadweep Islands (Lat: 8.0° - 12.5° N, Lng: 71.5° - 74.5° E)
  if (lat >= 8.0 && lat <= 12.5 && lng >= 71.5 && lng <= 74.5) return true;
  // Mainland India Polygon Point-In-Polygon check
  return pointInPolygon(lat, lng, INDIA_MAINLAND_POLYGON);
};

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
  const [gpsAccuracy, setGpsAccuracy] = useState(null);

  const retryTimeoutRef = useRef(null);

  // Authenticated employee data from MySQL and Auth Context
  const employee = user?.employee || {};
  const rawPolicy = String(
    branchData?.attendance_policy ||
    employee.attendance_policy ||
    user?.attendance_policy ||
    'OFFICE'
  ).toUpperCase().trim();

  const policyType = rawPolicy.includes('ANYWHERE')
    ? 'ANYWHERE'
    : rawPolicy.includes('HYBRID')
      ? 'HYBRID'
      : 'OFFICE';

  const remoteAuthorized = Boolean(
    branchData?.remote_allowed !== undefined
      ? branchData.remote_allowed
      : employee.remote_allowed !== undefined
      ? employee.remote_allowed
      : user?.remote_allowed
  );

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

  const evaluatePolicyAndGeofence = useCallback((userLat, userLng, accuracy) => {
    // 1. Authoritative India Geographic Boundary
    const isPointInIndia = isInsideIndia(userLat, userLng);

    // 2. Office Distance Calculation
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
    setGpsAccuracy(accuracy);

    // 3. Evaluate based on Employee's Assigned Attendance Policy
    if (policyType === 'ANYWHERE') {
      if (!isPointInIndia) {
        setIsAllowed(false);
        setStatusTitle('Outside Indian Territory');
        setStatusDesc('Anywhere in India policy allows attendance only within Indian territory.');
      } else {
        setIsAllowed(true);
        setStatusTitle('Location Verified (Anywhere in India)');
        setStatusDesc(`GPS signal verified inside India (±${accuracy}m accuracy). Ready to mark attendance.`);
      }
    } else if (policyType === 'OFFICE') {
      if (inside) {
        setIsAllowed(true);
        setStatusTitle('Within Office Geofence');
        setStatusDesc(`Distance: ~${dist}m away from ${activeBranch.name} (Allowed radius: ${radius}m)`);
      } else {
        setIsAllowed(false);
        setStatusTitle('Outside Office Geofence');
        setStatusDesc(`You are ${dist}m away from ${activeBranch.name} (Allowed radius: ${radius}m). Office policy requires on-site attendance.`);
      }
    } else if (policyType === 'HYBRID') {
      if (inside) {
        setIsAllowed(true);
        setStatusTitle('Within Office Geofence (Hybrid)');
        setStatusDesc(`Distance: ~${dist}m away from ${activeBranch.name} (Office Punch)`);
      } else if (remoteAuthorized) {
        if (!isPointInIndia) {
          setIsAllowed(false);
          setStatusTitle('Outside Indian Territory');
          setStatusDesc('Remote attendance is only permitted within Indian territory.');
        } else {
          setIsAllowed(true);
          setStatusTitle('Approved Remote / Field Punch');
          setStatusDesc(`Remote attendance authorized (~${dist}m away from office). Accuracy: ±${accuracy}m`);
        }
      } else {
        setIsAllowed(false);
        setStatusTitle('Remote Authorization Required');
        setStatusDesc(`You are ${dist}m away from office and do not have an approved remote/field authorization.`);
      }
    }
  }, [activeBranch, policyType, remoteAuthorized]);

  // Robust location detection with high-accuracy first and balanced fallback on timeout
  const fetchLocation = useCallback(() => {
    setLoading(true);
    setErrorMsg(null);

    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    if (!('geolocation' in navigator)) {
      setLoading(false);
      setIsAllowed(false);
      setErrorMsg('Geolocation is not supported by your current browser.');
      return;
    }

    // Phase 1: Request High Accuracy
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 10);
        const loc = {
          latitude: userLat,
          longitude: userLng,
          accuracy,
          timestamp: pos.timestamp || Date.now(),
        };
        setLocation(loc);
        evaluatePolicyAndGeofence(userLat, userLng, accuracy);
        setLoading(false);
      },
      (err) => {
        // If high accuracy timed out (code 3), retry once with standard accuracy
        if (err.code === 3) {
          navigator.geolocation.getCurrentPosition(
            (pos2) => {
              const userLat = pos2.coords.latitude;
              const userLng = pos2.coords.longitude;
              const accuracy = Math.round(pos2.coords.accuracy || 30);
              const loc = {
                latitude: userLat,
                longitude: userLng,
                accuracy,
                timestamp: pos2.timestamp || Date.now(),
              };
              setLocation(loc);
              evaluatePolicyAndGeofence(userLat, userLng, accuracy);
              setLoading(false);
            },
            (err2) => {
              setLoading(false);
              setIsAllowed(false);
              setErrorMsg('GPS request timed out. Please click "Refresh GPS" or check network/location connection.');
            },
            { enableHighAccuracy: false, timeout: 12000, maximumAge: 15000 }
          );
          return;
        }

        setLoading(false);
        setIsAllowed(false);

        if (err.code === 1) {
          setErrorMsg('Location permission denied. Please click the lock icon 🔒 in your browser address bar to allow location access.');
        } else if (err.code === 2) {
          setErrorMsg('Location unavailable. Please check that device GPS/location services are turned on.');
        } else {
          setErrorMsg(err.message || 'Unable to retrieve location. Please check your browser location settings.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, [evaluatePolicyAndGeofence]);

  useEffect(() => {
    if (isOpen) {
      fetchLocation();
    }
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [isOpen, fetchLocation]);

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
            {policyType !== 'ANYWHERE' ? (
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
                Assigned Geofence Radius: <strong>{activeBranch.geofence_radius || 250}m</strong>
              </p>
            ) : (
              <p className="text-xs text-[#53758A] dark:text-[#A9C4D5]">
                Nationwide Attendance: <strong>All Indian States & Union Territories</strong>
              </p>
            )}
            {gpsAccuracy !== null && !loading && (
              <p className="text-[10px] text-slate-500 dark:text-[#A9C4D5] font-mono">
                Signal Precision: ±{gpsAccuracy}m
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
