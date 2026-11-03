import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, CheckCircle2, AlertTriangle, X, RefreshCw } from 'lucide-react';

const GPSGeofenceModal = ({ isOpen, onClose, branchData, onPunchSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [isInside, setIsInside] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const branch = branchData || {
    name: 'Headquarters Campus',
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

  const fetchLocation = () => {
    setLoading(true);
    setErrorMsg(null);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLat = pos.coords.latitude;
          const userLng = pos.coords.longitude;
          setLocation({
            latitude: userLat,
            longitude: userLng,
            accuracy: Math.round(pos.coords.accuracy),
          });
          const branchLat = Number(branch.latitude);
          const branchLng = Number(branch.longitude);
          const radius = Number(branch.geofence_radius) || 300;
          if (branchLat && branchLng) {
            const dist = calculateDistance(userLat, userLng, branchLat, branchLng);
            setDistance(dist);
            setIsInside(dist <= radius);
          } else {
            setDistance(0);
            setIsInside(true);
          }
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          setIsInside(false);
          setErrorMsg(err.message || 'Location permission denied. Please enable GPS permissions.');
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
      fetchLocation();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '440px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} color="var(--primary)" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
              GPS Geofence Clock-In
            </h3>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '24px 16px' }}>
          {/* Radar animation */}
          <div className="gps-radar-container">
            <div className={`radar-ring ring-1 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-2 ${loading ? 'pulsing' : ''}`}></div>
            <div className={`radar-ring ring-3 ${loading ? 'pulsing' : ''}`}></div>
            <div className="radar-center-pin">
              <Navigation size={28} color="#2563eb" className={loading ? 'spinning-needle' : ''} />
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 6px 0' }}>
              {branch.name}
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              Geofence Radius: {branch.geofence_radius} meters
            </p>
          </div>

          {/* Verification Status Card */}
          <div
            style={{
              margin: '18px 0 6px 0',
              padding: '14px',
              borderRadius: '12px',
              background: isInside ? 'var(--success-bg)' : 'var(--danger-bg)',
              border: `1px solid ${isInside ? '#a7f3d0' : '#fecaca'}`,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textAlign: 'left',
            }}
          >
            {isInside && !errorMsg ? (
              <CheckCircle2 size={24} color="#10b981" />
            ) : (
              <AlertTriangle size={24} color="#ef4444" />
            )}
            <div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  color: isInside && !errorMsg ? '#065f46' : '#991b1b',
                }}
              >
                {loading
                  ? 'Acquiring GPS Signal...'
                  : errorMsg
                    ? 'GPS Error'
                    : isInside
                      ? 'Within Branch Geofence'
                      : 'Out of Geofence Range'}
              </div>
              <div style={{ fontSize: '0.75rem', color: isInside && !errorMsg ? '#047857' : '#b91c1c' }}>
                {loading
                  ? 'Calculating distance...'
                  : errorMsg
                    ? errorMsg
                    : `Distance: ~${distance}m away (Accuracy ±${location?.accuracy || 5}m)`}
              </div>
            </div>
          </div>
        </div>

        <div
          className="modal-footer"
          style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}
        >
          <button
            className="btn-secondary"
            onClick={fetchLocation}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} /> Refresh GPS
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              disabled={loading || !isInside || Boolean(errorMsg) || !location}
              onClick={() => {
                onPunchSuccess({
                  latitude: location.latitude,
                  longitude: location.longitude,
                  method: 'GPS',
                });
                onClose();
              }}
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
