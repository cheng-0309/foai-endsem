import { useState, useCallback, useEffect, useRef } from 'react';
import { createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS = {
  success: '#10b981',
  error: '#ef4444',
  info: '#6366f1',
  warning: '#f59e0b',
};

function Toast({ id, message, type = 'info', onRemove }) {
  const Icon = ICONS[type];
  const color = COLORS[type];

  useEffect(() => {
    const t = setTimeout(() => onRemove(id), 3500);
    return () => clearTimeout(t);
  }, [id, onRemove]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        background: 'var(--bg-card)', border: `1px solid ${color}44`,
        borderLeft: `4px solid ${color}`,
        borderRadius: '10px', padding: '10px 14px',
        boxShadow: `0 4px 20px rgba(0,0,0,0.3)`,
        minWidth: '260px', maxWidth: '340px',
        cursor: 'pointer',
      }}
      onClick={() => onRemove(id)}
    >
      <Icon size={16} color={color} style={{ flexShrink: 0 }} />
      <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', flex: 1, lineHeight: 1.4 }}>
        {message}
      </p>
      <X size={13} color="var(--text-muted)" style={{ flexShrink: 0 }} />
    </motion.div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'info') => {
    const id = ++idRef.current;
    setToasts(prev => [...prev.slice(-4), { id, message, type }]);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div style={{
        position: 'fixed', bottom: '5.5rem', right: '1.5rem',
        display: 'flex', flexDirection: 'column', gap: '8px',
        zIndex: 2000, pointerEvents: 'none',
      }}>
        <AnimatePresence mode="popLayout">
          {toasts.map(t => (
            <div key={t.id} style={{ pointerEvents: 'auto' }}>
              <Toast {...t} onRemove={remove} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
