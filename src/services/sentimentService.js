import axios from 'axios';

const HF_API_KEY = import.meta.env.VITE_HF_API_KEY;
const SENTIMENT_MODEL = 'mrm8488/distilroberta-finetuned-financial-news-sentiment-analysis';

// Simple in-memory cache to avoid redundant calls
const sentimentCache = new Map();

export const analyzeSentiment = async (text) => {
  if (!text) return null;
  if (!HF_API_KEY || HF_API_KEY === 'hf_placeholder') {
    return null;
  }

  if (sentimentCache.has(text)) {
    return sentimentCache.get(text);
  }

  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${SENTIMENT_MODEL}`,
      { inputs: text },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data[0]) {
      const results = response.data[0];
      // Check if it's an array of results
      if (Array.isArray(results)) {
        const topSentiment = results.reduce((prev, current) => 
          (prev.score > current.score) ? prev : current
        );
        sentimentCache.set(text, topSentiment);
        return topSentiment;
      }
    }
    return null;
  } catch (error) {
    if (error.response?.status === 429) {
      console.warn('Sentiment API rate limit reached. Retrying later.');
    }
    return null;
  }
};
