import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  X,
  RefreshCw,
  Home,
  Compass,
} from 'lucide-react';

const GPSGeofenceModal = ({ isOpen, onClose, branchData, onPunchSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [isInside, setIsInside] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [calibratedBranch, setCalibratedBranch] = useState(null);

  const activeBranch = calibratedBranch || branchData || {
    name: 'Ahmedabad Headquarters',
    latitude: 23.022505,
    longitude: 72.5713621,
    geofence_radius: 300,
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

  const evaluateGeofence = (userLat, userLng, currentBranch) => {
    const bLat = Number(currentBranch.latitude);
    const bLng = Number(currentBranch.longitude);
    const radius = Number(currentBranch.geofence_radius) || 300;

    if (bLat && bLng) {
      const dist = calculateDistance(userLat, userLng, bLat, bLng);
      setDistance(dist);
      setIsInside(dist <= radius);
    } else {
      setDistance(0);
      setIsInside(true);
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
          const loc = {
            latitude: userLat,
            longitude: userLng,
            accuracy: Math.round(pos.coords.accuracy || 10),
          };
          setLocation(loc);
          evaluateGeofence(userLat, userLng, activeBranch);
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          setIsInside(false);
          setErrorMsg(err.message || 'Location permission denied. Please allow GPS in browser.');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setLoading(false);
      setIsInside(false);
      setErrorMsg('Geolocation is not supported by your current browser.');
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCalibratedBranch(null);
      fetchLocation();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Allows local testing to calibrate office to user location
  const handleCalibrateToCurrent = () => {
    if (!location) return;
    const calibrated = {
      ...activeBranch,
      latitude: location.latitude,
      longitude: location.longitude,
      geofence_radius: 500,
    };
    setCalibratedBranch(calibrated);
    evaluateGeofence(location.latitude, location.longitude, calibrated);
  };

  const handleRemotePunch = () => {
    onPunchSuccess({
      latitude: location?.latitude || null,
      longitude: location?.longitude || null,
      status: 'Work From Home',
      requested_status: 'Work From Home',
      attendance_method: 'GPS',
      method: 'GPS',
    });
    onClose();
  };

  const handleInOfficePunch = () => {
    if (!isInside || !location) return;
    onPunchSuccess({
      latitude: location.latitude,
      longitude: location.longitude,
      attendance_method: 'GPS',
      method: 'GPS',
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
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <MapPin size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#082B40] dark:text-white leading-tight">
                GPS Geofence Clock-In
              </h3>
              <p className="text-[11px] text-[#53758A] dark:text-[#A9C4D5]">
                Verify your proximity to company office radius
              </p>
            </div>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body text-center p-6 space-y-4">
          {/* Radar animation */}
          <div className="gps-radar-container relative w-32 h-32 mx-auto flex items-center justify-center">
            <div className={`radar-ring ring-1 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-2 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-3 ${loading ? 'pulsing' : ''}`}></div>
            <div className="radar-center-pin w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 z-10">
              <Navigation size={20} className={loading ? 'spinning-needle animate-spin' : ''} />
            </div>
          </div>

          <div>
            <h4 className="text-base font-extrabold text-[#082B40] dark:text-white">
              {activeBranch.name}
            </h4>
            <p className="text-xs text-[#53758A] dark:text-[#A9C4D5] mt-0.5">
              Authorized Geofence Radius: <strong>{activeBranch.geofence_radius}m</strong>
            </p>
          </div>

          {/* Verification Status Card */}
          <div
            className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
              isInside && !errorMsg
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
            }`}
          >
            {isInside && !errorMsg ? (
              <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle size={22} className="text-rose-500 shrink-0 mt-0.5" />
            )}
            <div>
              <div
                className={`text-xs sm:text-sm font-bold ${
                  isInside && !errorMsg
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-rose-800 dark:text-rose-300'
                }`}
              >
                {loading
                  ? 'Acquiring GPS Signal...'
                  : errorMsg
                    ? 'GPS Error'
                    : isInside
                      ? 'Within Branch Geofence'
                      : 'Out of Geofence Range'}
              </div>
              <div
                className={`text-xs mt-0.5 font-medium ${
                  isInside && !errorMsg
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {loading
                  ? 'Computing distance to office...'
                  : errorMsg
                    ? errorMsg
                    : `Distance: ~${distance}m away (Accuracy ±${location?.accuracy || 10}m)`}
              </div>
            </div>
          </div>

          {/* If out of range: Show Work From Home & Demo Calibrate options */}
          {!isInside && !loading && (
            <div className="space-y-2 pt-1 text-left">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
                <span className="font-bold">Working Remotely?</span> You are outside the office zone. You can punch as <strong>Work From Home (Remote)</strong> or calibrate GPS coordinates for local testing.
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCalibrateToCurrent}
                  className="flex-1 py-2 px-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 transition flex items-center justify-center gap-1.5"
                >
                  <Compass size={13} />
                  <span>Calibrate Demo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemotePunch}
                  className="flex-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Home size={13} />
                  <span>Punch as WFH</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer flex items-center justify-between p-4 bg-slate-50 dark:bg-[#061B2C] border-t border-[#D2E4EE] dark:border-[#24566B]">
          <button
            type="button"
            className="btn-secondary"
            onClick={fetchLocation}
            disabled={loading}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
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
              disabled={loading || !isInside || Boolean(errorMsg) || !location}
              onClick={handleInOfficePunch}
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
