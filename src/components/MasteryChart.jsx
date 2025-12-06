import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const MasteryChart = ({ dataByTopic = {} }) => {
  const labels = Object.keys(dataByTopic);
  const data = {
    labels,
    datasets: [
      {
        label: 'Mastery %',
        data: labels.map((k) => Math.round((dataByTopic[k] || 0) * 100)),
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
      },
    ],
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
    },
    scales: {
      y: { beginAtZero: true, max: 100 },
    },
  };

  return (
    <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 card-shadow">
      <div className="text-sm text-gray-500 mb-2">Mastery by topic</div>
      <Bar data={data} options={options} height={120} />
    </div>
  );
};

export default MasteryChart;
