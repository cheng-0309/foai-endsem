import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { Satellite, Users, Zap, MapPin, RefreshCw, Globe, AlertCircle } from 'lucide-react';

const ISS_ICON = L.divIcon({
  className: 'iss-marker',
  html: `<div style="width:40px;height:40px;background:linear-gradient(135deg,#6366f1,#06b6d4);border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 0 24px rgba(99,102,241,0.9);">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2L8.5 12H4l4 3-1.5 7L12 18l5.5 4L16 15l4-3h-4.5z"/>
    </svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.lat, position.lng], map.getZoom());
  }, [position, map]);
  return null;
}

export default function ISSTracker({
  position, trajectory, speed, astronauts, astronautCount,
  location, loading, error, lastUpdated, refresh, isDark,
}) {
  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '500px', borderRadius: '16px' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '12px' }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '16px', padding: '2.5rem', textAlign: 'center',
        }}
      >
        <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: '#ef4444', fontWeight: 600, marginBottom: '0.5rem' }}>ISS Feed Unavailable</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>{error}</p>
        <button
          onClick={refresh}
          style={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white',
            border: 'none', borderRadius: '10px', padding: '10px 24px',
            cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
            display: 'inline-flex', alignItems: 'center', gap: '8px',
          }}
        >
          <RefreshCw size={14} /> Retry
        </button>
      </motion.div>
    );
  }

  const polylinePositions = trajectory.map(p => [p.lat, p.lng]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: '1.5rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 4px 30px rgba(99,102,241,0.1)' }}
      >
        <MapContainer
          center={position ? [position.lat, position.lng] : [0, 0]}
          zoom={3}
          style={{ height: '520px', width: '100%' }}
          zoomControl={true}
          scrollWheelZoom={true}
        >
          <TileLayer
            url={isDark
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {position && (
            <Marker position={[position.lat, position.lng]} icon={ISS_ICON}>
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', lineHeight: 1.6 }}>
                  <strong style={{ color: '#6366f1' }}>🛰️ ISS Position</strong><br />
                  📍 {location || 'Over the ocean'}<br />
                  Lat: {position.lat.toFixed(4)}° · Lon: {position.lng.toFixed(4)}°<br />
                  Speed: ~{speed.toLocaleString()} km/h
                </div>
              </Popup>
            </Marker>
          )}
          {polylinePositions.length > 1 && (
            <Polyline positions={polylinePositions} color="#6366f1" weight={2.5} opacity={0.8} dashArray="6 4" />
          )}
          {position && <MapUpdater position={position} />}
        </MapContainer>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Live Telemetry
              </span>
            </div>
            <button
              onClick={refresh}
              title="Refresh ISS data"
              style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: '8px', padding: '5px 10px', cursor: 'pointer',
                color: 'var(--text-secondary)', fontSize: '0.7rem',
                display: 'flex', alignItems: 'center', gap: '5px',
                transition: 'all 0.2s',
              }}
            >
              <RefreshCw size={12} /> Refresh
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {[
              { label: 'Latitude', value: position ? `${position.lat.toFixed(4)}°` : '—', icon: MapPin, color: '#6366f1' },
              { label: 'Longitude', value: position ? `${position.lng.toFixed(4)}°` : '—', icon: MapPin, color: '#8b5cf6' },
              { label: 'Speed', value: `${speed.toLocaleString()} km/h`, icon: Zap, color: '#f59e0b' },
              { label: 'Orbit Alt', value: '~408 km', icon: Satellite, color: '#06b6d4' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '0.75rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <Icon size={12} color={color} />
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</span>
                </div>
                <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '10px',
            padding: '0.75rem', border: '1px solid var(--border)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <Globe size={12} color="#10b981" />
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Over</span>
            </div>
            <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {location || '🌊 Open Ocean'}
            </p>
            {lastUpdated && (
              <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Updated {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1.25rem', flex: 1 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={16} color="#6366f1" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>Crew Aboard ISS</span>
            </div>
            <span style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white',
              fontSize: '0.7rem', fontWeight: 700, padding: '2px 10px', borderRadius: '20px',
            }}>
              {astronautCount} people
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
            {astronauts.map((a, i) => (
              <motion.div
                key={a.name}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '8px 10px', background: 'var(--bg-secondary)',
                  borderRadius: '8px', border: '1px solid var(--border)',
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: `hsl(${(i * 40 + 220) % 360}, 70%, 55%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, color: 'white', flexShrink: 0,
                }}>
                  {a.name.charAt(0)}
                </div>
                <div>
                  <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>{a.name}</p>
                  <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{a.craft}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
