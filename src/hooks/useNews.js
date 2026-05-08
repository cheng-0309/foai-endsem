import { useState, useEffect, useCallback } from 'react';
import { getFromStorage, setToStorage } from '../utils/helpers';

const NEWS_CACHE_KEY = 'iss_dashboard_news';
const HN_API = 'https://hacker-news.firebaseio.com/v0';
const GUARDIAN_API = 'https://content.guardianapis.com/search';

function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').trim();
}

async function fetchHackerNews(count = 5) {
  const topRes = await fetch(`${HN_API}/topstories.json`);
  const ids = await topRes.json();
  const slice = ids.slice(0, 20);
  const stories = await Promise.all(
    slice.map(id => fetch(`${HN_API}/item/${id}.json`).then(r => r.json()))
  );
  return stories
    .filter(s => s && s.url && s.title)
    .slice(0, count)
    .map((s, i) => ({
      id: `hn-${s.id}`,
      title: s.title,
      description: `${s.score} points · ${s.descendants ?? 0} comments on Hacker News`,
      url: s.url,
      urlToImage: `https://www.google.com/s2/favicons?sz=128&domain=${new URL(s.url).hostname}`,
      author: s.by || 'Hacker News',
      publishedAt: new Date(s.time * 1000).toISOString(),
      source: { name: 'Hacker News' },
      category: 'technology',
    }));
}

async function fetchGuardianScience(count = 5) {
  const url = `${GUARDIAN_API}?section=science&show-fields=thumbnail,trailText,byline&page-size=${count}&api-key=test`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Guardian API error');
  const data = await res.json();
  return (data.response?.results || []).map((item, i) => ({
    id: `guardian-${item.id}`,
    title: item.webTitle || 'No title',
    description: stripHtml(item.fields?.trailText || '').substring(0, 220) + '…',
    url: item.webUrl || '#',
    urlToImage: item.fields?.thumbnail || null,
    author: item.fields?.byline || 'The Guardian',
    publishedAt: item.webPublicationDate || new Date().toISOString(),
    source: { name: 'The Guardian' },
    category: 'science',
  }));
}

export function useNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadNews = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh) {
      const cached = getFromStorage(NEWS_CACHE_KEY);
      if (cached && cached.length > 0) {
        setArticles(cached);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const [tech, sci] = await Promise.allSettled([
        fetchHackerNews(5),
        fetchGuardianScience(5),
      ]);

      const combined = [
        ...(tech.status === 'fulfilled' ? tech.value : []),
        ...(sci.status === 'fulfilled' ? sci.value : []),
      ];

      if (combined.length === 0) throw new Error('No articles fetched');

      setArticles(combined);
      setToStorage(NEWS_CACHE_KEY, combined);
    } catch (err) {
      setError('Could not load news. Please refresh.');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    localStorage.removeItem(NEWS_CACHE_KEY);
    loadNews(true);
  }, [loadNews]);

  useEffect(() => { loadNews(); }, [loadNews]);

  return { articles, loading, error, refresh };
}
