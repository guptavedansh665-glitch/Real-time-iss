import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import ISSMap from './components/iss/ISSMap';
import SpeedChart from './components/charts/SpeedChart';
import Chatbot from './components/chat/Chatbot';
import NewsDistribution from './components/charts/NewsDistribution';
import { useISSData } from './hooks/useISSData';
import { fetchNews, getMockNews } from './services/newsService';
import { analyzeSentiment } from './services/sentimentService';

/* ── contexts ─────────────────────────────────── */
const ThemeCtx = createContext();
const ToastCtx = createContext();
export const useTheme = () => useContext(ThemeCtx);
export const useToast = () => useContext(ToastCtx);

/* ── Theme ─────────────────────────────────────── */
const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));
  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
};

/* ── Toast ─────────────────────────────────────── */
const ToastProvider = ({ children }) => {
  const [toasts, set] = useState([]);
  const push = useCallback((type, msg) => {
    const id = Date.now();
    set(p => [...p, { id, type, msg }]);
    setTimeout(() => set(p => p.filter(t => t.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="toast-stack">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
};

/* ── News Card Row ─────────────────────────────── */
const NewsCardRow = ({ article, idx }) => {
  const [open, setOpen] = useState(false);
  const d = new Date(article.date);
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const authorName = article.authors?.[0]?.name || '';

  return (
    <div className={`news-card-row${open ? ' expanded' : ''}`}>
      <div className="ncr-thumb">
        {article.image ? (
          <img src={article.image} alt="" loading="lazy" />
        ) : (
          <div className="ncr-no-img">📰</div>
        )}
        <span className="ncr-index">{idx + 1}</span>
      </div>

      <div className="ncr-body">
        <div className="ncr-top">
          <div className="ncr-meta">
            <span className="ncr-source">{article.source?.title || 'Source'}</span>
            <span className="ncr-date">{dateStr}</span>
          </div>
          <button className="ncr-toggle" onClick={() => setOpen(!open)}>
            {open ? '−' : '+'}
          </button>
        </div>

        <h3 className="ncr-title">{article.title}</h3>

        <div className={`ncr-drawer${open ? ' ncr-drawer-open' : ''}`}>
          <div className="ncr-drawer-inner">
            <p className="ncr-desc">{article.body}</p>
            {authorName && <p className="ncr-author">By {authorName}</p>}
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn link ncr-link"
            >
              Read more →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── App ───────────────────────────────────────── */
function App() {
  const { theme, toggle } = useTheme();
  const { push } = useToast();
  const { currentPosition, path, speed, people, locationName, loading, error, history, refreshISS, autoRefresh, toggleAutoRefresh } = useISSData();
  const [articles, setArticles] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date');

  useEffect(() => {
    if (error) push('error', error);
  }, [error]);

  /* news */
  const loadNews = async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const [sci, tech] = await Promise.all([fetchNews('science', 5), fetchNews('technology', 5)]);
      let all = [...sci, ...tech];
      if (!all.length) all = [...getMockNews('science'), ...getMockNews('technology')];
      setArticles(all);
    } catch {
      setNewsError('Failed to fetch news');
      setArticles([...getMockNews('science'), ...getMockNews('technology')]);
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => { loadNews(); }, []);

  const filtered = React.useMemo(() => {
    let r = [...articles];
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(a => a.title?.toLowerCase().includes(q) || a.body?.toLowerCase().includes(q));
    }
    r.sort((a, b) =>
      sort === 'date'
        ? new Date(b.date) - new Date(a.date)
        : (a.source?.title || '').localeCompare(b.source?.title || '')
    );
    return r;
  }, [articles, search, sort]);

  const dashCtx = {
    iss: {
      location: locationName,
      lat: currentPosition?.lat?.toFixed(4) || '—',
      lng: currentPosition?.lng?.toFixed(4) || '—',
      speed: Math.round(speed),
      peopleCount: people.number,
      peopleNames: people.people.map(p => p.name).join(', ')
    },
    news: {
      count: articles.length,
      headlines: articles.slice(0, 5).map(a => a.title).join('; ')
    }
  };

  return (
    <div className="app-shell">
      {/* ── header ── */}
      <header className="app-header">
        <div>
          <p className="eyebrow">Mission Control Dashboard</p>
          <h1>🛰️ Orbital Intelligence</h1>
        </div>
        <div className="inline-actions">
          <button className="theme-toggle" onClick={toggle}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      {/* ── grid ── */}
      <div className="grid-layout">
        {/* ISS panel – 8 cols */}
        <div className="panel panel-iss">
          <div className="panel-head">
            <h2>🛰️ ISS Live Tracking</h2>
            <div className="inline-actions">
              <button className="btn ghost" onClick={refreshISS} disabled={loading}>
                {loading ? '⏳' : '🔄'} Refresh Now
              </button>
              <button className="btn ghost" onClick={toggleAutoRefresh}>
                Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <p>Latitude / Longitude</p>
              <strong>{loading || !currentPosition ? '—' : `${currentPosition.lat.toFixed(3)}, ${currentPosition.lng.toFixed(3)}`}</strong>
            </div>
            <div className="stat-card">
              <p>Speed</p>
              <strong>{loading ? '—' : `${speed.toFixed(2)} km/h`}</strong>
            </div>
            <div className="stat-card">
              <p>Nearest Place</p>
              <strong>{loading ? '—' : locationName}</strong>
            </div>
            <div className="stat-card">
              <p>Tracked Positions</p>
              <strong>{path.length}</strong>
            </div>
          </div>

          <div className="map-wrap">
            {loading && <span className="map-loading">Syncing orbit…</span>}
            <div className="iss-map">
              {!loading && <ISSMap currentPosition={currentPosition} path={path} />}
            </div>
          </div>
        </div>

        {/* Speed chart – 4 cols */}
        <div className="panel">
          <div className="panel-head">
            <h2>📈 ISS Speed Trend</h2>
            <span className="meta" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--ok)' }}></span>
              Working
            </span>
          </div>
          <div className="chart-wrap compact">
            <SpeedChart history={history} theme={theme} />
          </div>
        </div>

        {/* Crew – 4 cols */}
        <div className="panel">
          <div className="panel-head">
            <h2>👨‍🚀 Crew in Space</h2>
            <span className="meta">{people.number} people</span>
          </div>
          {loading ? (
            <div className="skeleton-grid">
              {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 48 }} />)}
            </div>
          ) : (
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {people.people.map((p, i) => (
                <div key={i} className="stat-card" style={{ marginBottom: '0.4rem' }}>
                  <strong>{p.name}</strong>
                  <p>{p.craft}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* News distribution – 4 cols */}
        <div className="panel">
          <div className="panel-head">
            <h2>📊 Source Distribution</h2>
          </div>
          <div className="chart-wrap compact">
            {newsLoading ? (
              <div className="skeleton" style={{ height: '100%' }} />
            ) : (
              <NewsDistribution articles={articles} theme={theme} />
            )}
          </div>
        </div>

        {/* News – 8 cols */}
        <div className="panel panel-news">
          <div className="panel-head">
            <h2>📰 Breaking News</h2>
            <div className="inline-actions">
              <button className="btn ghost" onClick={loadNews} disabled={newsLoading}>
                {newsLoading ? '⏳' : '🔄'} Refresh
              </button>
            </div>
          </div>

          <div className="news-toolbar">
            <input
              placeholder="Search articles…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="date">Sort: Date</option>
              <option value="source">Sort: Source</option>
            </select>
          </div>

          {newsError && (
            <div className="error-box">
              <span>⚠️ {newsError}</span>
              <button className="btn" onClick={loadNews}>Retry</button>
            </div>
          )}

          <div className="news-list">
            {newsLoading ? (
              <div className="skeleton-grid">
                {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton" />)}
              </div>
            ) : filtered.length > 0 ? (
              filtered.map((a, i) => (
                <NewsCardRow key={a.uri || i} article={a} idx={i} />
              ))
            ) : (
              <p className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                No articles match your search.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Chat */}
      <Chatbot dashboardData={dashCtx} />
    </div>
  );
}

/* ── wrapper ── */
export default function AppWrapper() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  );
}
