import axios from 'axios';

const NEWS_CACHE_KEY = 'news_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// Placeholder API Key - User should replace this in .env
const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY || 'e9726245-5d9c-46a2-9a3c-b7156c496155';

export const fetchNews = async (category = 'science', count = 5) => {
  // Check cache first
  const cache = localStorage.getItem(`${NEWS_CACHE_KEY}_${category}`);
  if (cache) {
    const { data, timestamp } = JSON.parse(cache);
    if (Date.now() - timestamp < CACHE_DURATION) {
      return data;
    }
  }

  try {
    const response = await axios.get(`https://eventregistry.org/api/v1/article/getArticles`, {
      params: {
        action: 'getArticles',
        keyword: category,
        articlesPage: 1,
        articlesCount: count,
        articlesSortBy: 'date',
        articlesSortByAsc: false,
        resultType: 'articles',
        apiKey: NEWS_API_KEY,
      }
    });

    const articles = response.data.articles?.results || [];
    
    // Save to cache
    localStorage.setItem(`${NEWS_CACHE_KEY}_${category}`, JSON.stringify({
      data: articles,
      timestamp: Date.now()
    }));

    return articles;
  } catch (error) {
    console.error(`Error fetching news for ${category}:`, error);
    // Return mock news on failure to keep UI functional
    const mock = getMockNews(category);
    // Cache mock for future calls
    localStorage.setItem(`${NEWS_CACHE_KEY}_${category}`, JSON.stringify({ data: mock, timestamp: Date.now() }));
    return mock;
  }
};

export const getMockNews = (category) => {
  return [
    {
      uri: `${category}-1`,
      title: `${category.charAt(0).toUpperCase() + category.slice(1)}: New Breakthrough in Space Exploration`,
      body: 'Scientists have discovered a new way to travel faster than light using quantum entanglement...',
      source: { title: 'Cosmic Times' },
      date: new Date().toISOString(),
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop',
      url: '#'
    },
    {
      uri: `${category}-2`,
      title: 'Global Tech Summit 2026: The Future of AI',
      body: 'Leading experts gather to discuss the ethical implications of sentient artificial intelligence...',
      source: { title: 'Tech Pulse' },
      date: new Date().toISOString(),
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=1000&auto=format&fit=crop',
      url: '#'
    },
    {
        uri: `${category}-3`,
        title: 'Quantum Computing Reaches New Milestone',
        body: 'IBM announces a 10,000 qubit processor that can solve complex climate models in seconds...',
        source: { title: 'Digital Frontier' },
        date: new Date().toISOString(),
        image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop',
        url: '#'
    }
  ];
};
