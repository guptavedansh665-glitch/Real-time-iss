import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Search, ArrowUpDown, Newspaper, AlertCircle, ChevronRight } from 'lucide-react';
import NewsCard from './NewsCard';
import { fetchNews, getMockNews } from '../../services/newsService';

const NewsGrid = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [categories] = useState(['science', 'technology']);

  const loadNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(categories.map(cat => fetchNews(cat, 5)));
      let allArticles = results.flat();
      if (allArticles.length === 0) {
        allArticles = [...getMockNews('science'), ...getMockNews('technology')];
      }
      setArticles(allArticles);
    } catch (err) {
      setError('Connection Interrupted');
      setArticles([...getMockNews('science'), ...getMockNews('technology')]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadNews(); }, []);

  const filteredAndSortedArticles = useMemo(() => {
    let result = [...articles];
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(a => a.title.toLowerCase().includes(query) || a.body.toLowerCase().includes(query));
    }
    result.sort((a, b) => sortBy === 'date' ? new Date(b.date) - new Date(a.date) : (a.source?.title || '').localeCompare(b.source?.title || ''));
    return result;
  }, [articles, searchQuery, sortBy]);

  return (
    <div className="space-y-24">
      {/* Search & Filter - Ultra Minimalist */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-white/10 pb-12">
        <div className="flex-1 max-w-xl group">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40 mb-4">Search Intelligence</p>
          <input 
            type="text" 
            placeholder="TYPE TO FILTER..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-none text-4xl font-black uppercase tracking-tighter focus:outline-none placeholder:opacity-10"
          />
        </div>

        <div className="flex gap-12">
          <button 
            onClick={() => setSortBy(sortBy === 'date' ? 'source' : 'date')}
            className="text-[10px] font-black uppercase tracking-[0.3em] hover:opacity-100 opacity-40 transition-opacity flex items-center gap-3"
          >
            Sort: {sortBy}
            <ArrowUpDown className="w-3 h-3" />
          </button>
          
          <button 
            onClick={loadNews}
            disabled={loading}
            className="text-[10px] font-black uppercase tracking-[0.3em] hover:opacity-100 opacity-40 transition-opacity flex items-center gap-3"
          >
            Refresh
            <RefreshCw className={loading ? "animate-spin w-3 h-3" : "w-3 h-3"} />
          </button>
        </div>
      </div>

      <div className="space-y-px">
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} className="py-24 border-b border-white/10 animate-pulse space-y-8">
              <div className="h-4 bg-white/5 w-24"></div>
              <div className="h-12 bg-white/5 w-3/4"></div>
              <div className="h-4 bg-white/5 w-1/2"></div>
            </div>
          ))
        ) : filteredAndSortedArticles.length > 0 ? (
          filteredAndSortedArticles.map((article, i) => (
            <NewsCard key={article.uri || i} article={article} index={i} />
          ))
        ) : (
          <div className="py-40 text-center space-y-8">
             <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-20">Zero Results Found</p>
             <button onClick={() => setSearchQuery('')} className="text-[10px] font-black uppercase tracking-[0.3em] hover:underline">Reset Feed</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsGrid;
