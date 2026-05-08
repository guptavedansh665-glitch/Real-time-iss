import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const NewsDistribution = ({ articles, theme }) => {
  // Count articles per source or category
  // For this demo, let's use sources for more variety
  const sourceCounts = articles.reduce((acc, article) => {
    const source = article.source?.title || 'Unknown';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});

  const labels = Object.keys(sourceCounts).slice(0, 5); // Top 5 sources
  const dataValues = labels.map(label => sourceCounts[label]);

  const data = {
    labels,
    datasets: [
      {
        data: dataValues,
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',  // blue
          'rgba(99, 102, 241, 0.7)',  // indigo
          'rgba(16, 185, 129, 0.7)',  // emerald
          'rgba(245, 158, 11, 0.7)',  // amber
          'rgba(239, 68, 68, 0.7)',   // red
        ],
        borderColor: theme === 'dark' ? '#0f172a' : '#ffffff',
        borderWidth: 2,
        hoverOffset: 15,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: theme === 'dark' ? '#cbd5e1' : '#475569',
          usePointStyle: true,
          padding: 20,
          font: {
            size: 11,
            family: "'Plus Jakarta Sans', sans-serif"
          }
        },
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
        titleColor: theme === 'dark' ? '#f8fafc' : '#0f172a',
        bodyColor: theme === 'dark' ? '#cbd5e1' : '#475569',
        borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
        borderWidth: 1,
        padding: 12,
      }
    },
    cutout: '70%',
  };

  return (
    <div className="h-full w-full flex items-center justify-center p-4">
      {articles.length > 0 ? (
        <Doughnut data={data} options={options} />
      ) : (
        <div className="text-text-tertiary italic text-sm">Gathering data...</div>
      )}
    </div>
  );
};

export default NewsDistribution;
