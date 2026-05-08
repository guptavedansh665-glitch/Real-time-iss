import React, { useState, useEffect } from 'react';
import { ExternalLink, Calendar, User, BarChart2, MapPin } from 'lucide-react';
import { analyzeSentiment } from '../../services/sentimentService';

const NewsCard = ({ article, index = 0 }) => {
  const [sentiment, setSentiment] = useState(null);
  const [loadingSentiment, setLoadingSentiment] = useState(false);

  const {
    title,
    body,
    source,
    date,
    image,
    url,
    authors = [],
    location = null
  } = article;

  useEffect(() => {
    let timeoutId;
    const getSentiment = async () => {
      setLoadingSentiment(true);
      timeoutId = setTimeout(async () => {
        const res = await analyzeSentiment(title);
        setSentiment(res);
        setLoadingSentiment(false);
      }, index * 1000);
    };
    if (title) getSentiment();
    return () => timeoutId && clearTimeout(timeoutId);
  }, [title, index]);

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <div className="group border-b border-white/10 pb-16 pt-8 transition-colors hover:bg-white/[0.02]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Index & Date */}
        <div className="lg:col-span-1 space-y-4">
          <p className="text-4xl font-black mono opacity-10">{(index + 1).toString().padStart(2, '0')}</p>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-40 rotate-180 [writing-mode:vertical-lr]">{formattedDate}</p>
        </div>

        {/* Content */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 bg-white text-black">{source?.title || 'Report'}</span>
            {sentiment && (
              <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Sentiment: {sentiment.label}</span>
            )}
            {location && (
              <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 flex items-center gap-2">
                <MapPin className="w-3 h-3" /> {location.label}
              </span>
            )}
          </div>
          
          <h3 className="text-4xl font-black tracking-tighter uppercase leading-none group-hover:text-white transition-colors">
            {title}
          </h3>
          
          <p className="text-text-secondary text-lg leading-relaxed max-w-2xl font-medium line-clamp-3">
            {body}
          </p>
          
          <div className="pt-4">
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] group/link"
            >
              Access Intelligence 
              <ChevronRight className="w-4 h-4 transition-transform group-hover/link:translate-x-2" />
            </a>
          </div>
        </div>

        {/* Image */}
        <div className="lg:col-span-4 h-[300px] grayscale hover:grayscale-0 transition-all duration-700 overflow-hidden">
          <img 
            src={image || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop'} 
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

const ChevronRight = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 18 6-6-6-6"/>
  </svg>
);

export default NewsCard;
