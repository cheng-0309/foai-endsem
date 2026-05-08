import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, Globe, ExternalLink, RefreshCw, Tag } from 'lucide-react';
import { formatDate } from '../utils/helpers';

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
      <div className="skeleton" style={{ height: '180px' }} />
      <div style={{ padding: '1rem' }}>
        <div className="skeleton" style={{ height: '14px', marginBottom: '8px', width: '60%' }} />
        <div className="skeleton" style={{ height: '18px', marginBottom: '8px', width: '90%' }} />
        <div className="skeleton" style={{ height: '14px', marginBottom: '4px', width: '100%' }} />
        <div className="skeleton" style={{ height: '14px', width: '80%' }} />
      </div>
    </div>
  );
}

function ArticleCard({ article, index }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card-hover"
      style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', height: '180px', overflow: 'hidden', background: 'var(--bg-secondary)' }}>
        {article.urlToImage && !imgError ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            onError={() => setImgError(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--bg-card), var(--bg-secondary))',
          }}>
            <Globe size={40} color="var(--text-muted)" />
          </div>
        )}
        <div style={{
          position: 'absolute', top: '8px', left: '8px',
          background: article.category === 'technology'
            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            : 'linear-gradient(135deg, #06b6d4, #0ea5e9)',
          color: 'white', fontSize: '0.6rem', fontWeight: 700,
          padding: '3px 8px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {article.category}
        </div>
      </div>

      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={10} />
            {formatDate(article.publishedAt)}
          </span>
          <span style={{ width: 1, height: 10, background: 'var(--border)' }} />
          <span>{article.source?.name || article.author}</span>
        </div>

        <h3 style={{
          fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)',
          lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {article.title}
        </h3>

        <p style={{
          fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5,
          flex: 1, display: '-webkit-box', WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {article.description}
        </p>

        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            color: '#6366f1', fontSize: '0.75rem', fontWeight: 600,
            textDecoration: 'none', marginTop: '4px',
            transition: 'color 0.2s',
          }}
        >
          Read More <ExternalLink size={12} />
        </a>
      </div>
    </motion.div>
  );
}

export default function NewsDashboard({ articles, loading, error, refresh }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [filterCat, setFilterCat] = useState('all');

  const filtered = useMemo(() => {
    let result = [...articles];
    if (filterCat !== 'all') result = result.filter(a => a.category === filterCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.author?.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'date') result.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    if (sortBy === 'source') result.sort((a, b) => (a.source?.name || '').localeCompare(b.source?.name || ''));
    return result;
  }, [articles, search, sortBy, filterCat]);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '1.5rem', alignItems: 'center' }}>
        <div style={{
          flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', gap: '8px',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '8px 12px',
        }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              color: 'var(--text-primary)', fontSize: '0.85rem', flex: 1,
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'technology', 'science'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              style={{
                padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border)',
                cursor: 'pointer', fontSize: '0.75rem', fontWeight: 500,
                background: filterCat === cat ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--bg-card)',
                color: filterCat === cat ? 'white' : 'var(--text-secondary)',
                transition: 'all 0.2s',
              }}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{
              padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)',
              background: 'var(--bg-card)', color: 'var(--text-secondary)',
              fontSize: '0.75rem', cursor: 'pointer', outline: 'none',
            }}
          >
            <option value="date">Sort: Date</option>
            <option value="source">Sort: Source</option>
          </select>

          <button
            onClick={refresh}
            style={{
              padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border)',
              cursor: 'pointer', fontSize: '0.75rem', background: 'var(--bg-card)',
              color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px',
              transition: 'all 0.2s',
            }}
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem',
        }}>
          <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>⚠️ {error}</p>
          <button
            onClick={refresh}
            style={{
              background: '#ef4444', color: 'white', border: 'none',
              borderRadius: '8px', padding: '6px 14px', cursor: 'pointer',
              fontSize: '0.75rem', fontWeight: 600, flexShrink: 0,
              display: 'flex', alignItems: 'center', gap: '5px',
            }}
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {loading
          ? [...Array(10)].map((_, i) => <SkeletonCard key={i} />)
          : filtered.map((article, i) => (
              <ArticleCard key={article.id || i} article={article} index={i} />
            ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <Globe size={40} style={{ margin: '0 auto 1rem' }} />
          <p>No articles found. Try a different search or refresh.</p>
        </div>
      )}
    </div>
  );
}
