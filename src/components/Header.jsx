import { motion } from 'framer-motion';
import { Satellite, Activity, Sun, Moon, Newspaper, BarChart3, MessageSquare } from 'lucide-react';

const tabs = [
  { id: 'iss', label: 'ISS Tracker', icon: Satellite },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'charts', label: 'Analytics', icon: BarChart3 },
];

export default function Header({ activeTab, setActiveTab, isDark, toggleTheme, speed, astronautCount }) {
  return (
    <header
      style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(12px)',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', gap: '1rem' }}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}
          >
            <div style={{
              width: 38, height: 38, borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Satellite size={20} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, fontFamily: 'Space Grotesk, sans-serif' }}>
                ISS Dashboard
              </h1>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', lineHeight: 1 }}>Live Tracking</p>
            </div>
          </motion.div>

          <nav style={{ display: 'flex', gap: '4px', background: 'var(--bg-card)', borderRadius: '10px', padding: '4px' }}>
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '6px 14px', borderRadius: '8px', border: 'none',
                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500,
                    transition: 'all 0.2s ease',
                    background: active ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'transparent',
                    color: active ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  <Icon size={14} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: '8px', padding: '4px 10px', textAlign: 'center',
              }}>
                <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Speed</p>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6366f1' }}>{speed.toLocaleString()} km/h</p>
              </div>
              <div style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: '8px', padding: '4px 10px', textAlign: 'center',
              }}>
                <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Crew</p>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981' }}>{astronautCount}</p>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              style={{
                width: 36, height: 36, borderRadius: '8px', border: '1px solid var(--border)',
                background: 'var(--bg-card)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--text-secondary)', transition: 'all 0.2s ease',
              }}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
