import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './index.css';
import Header from './components/Header';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import Analytics from './components/Analytics';
import Chatbot from './components/Chatbot';
import { ToastProvider, useToast } from './components/Toast';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import { useTheme } from './hooks/useTheme';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function Dashboard() {
  const [activeTab, setActiveTab] = useState('iss');
  const { isDark, toggle: toggleTheme } = useTheme();
  const toast = useToast();

  const {
    position, trajectory, speed, speedHistory,
    astronauts, astronautCount, location,
    loading: issLoading, error: issError, lastUpdated, refresh: refreshISS,
  } = useISS();

  const { articles, loading: newsLoading, error: newsError, refresh: refreshNewsBase } = useNews();

  const refreshNews = () => {
    refreshNewsBase();
    toast('Fetching latest news…', 'info');
  };

  const handleRefreshISS = () => {
    refreshISS();
    toast('ISS data refreshed', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        toggleTheme={toggleTheme}
        speed={speed}
        astronautCount={astronautCount}
      />

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem' }}>
        <AnimatePresence mode="wait">
          {activeTab === 'iss' && (
            <motion.div key="iss" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.25 }}>
              <div style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Space Grotesk, sans-serif' }}>
                  🛰️ ISS Live Tracker
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>
                  Real-time position · Updates every 15 seconds · {trajectory.length} positions tracked
                </p>
              </div>
              <ISSTracker
                position={position}
                trajectory={trajectory}
                speed={speed}
                astronauts={astronauts}
                astronautCount={astronautCount}
                location={location}
                loading={issLoading}
                error={issError}
                lastUpdated={lastUpdated}
                refresh={handleRefreshISS}
                isDark={isDark}
              />
            </motion.div>
          )}

          {activeTab === 'news' && (
            <motion.div key="news" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.25 }}>
              <div style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Space Grotesk, sans-serif' }}>
                  📰 News Dashboard
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>
                  Technology & Science · Cached 15 min · {articles.length} articles
                </p>
              </div>
              <NewsDashboard
                articles={articles}
                loading={newsLoading}
                error={newsError}
                refresh={refreshNews}
              />
            </motion.div>
          )}

          {activeTab === 'charts' && (
            <motion.div key="charts" variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.25 }}>
              <div style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Space Grotesk, sans-serif' }}>
                  📊 Data Analytics
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>
                  ISS speed trend · News category distribution
                </p>
              </div>
              <Analytics speedHistory={speedHistory} articles={articles} isDark={isDark} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Chatbot issData={position ? { ...position, speed } : null} articles={articles} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  );
}
