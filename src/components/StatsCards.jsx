import React from 'react';

const Stat = ({ label, value, sub }) => (
  <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 card-shadow">
    <div className="text-xs uppercase tracking-wide text-gray-500">{label}</div>
    <div className="text-2xl font-semibold mt-1">{value}</div>
    {sub ? <div className="text-xs text-gray-500 mt-1">{sub}</div> : null}
  </div>
);

const StatsCards = ({ due = 0, streak = 0, accuracy = 0 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Stat label="Due today" value={due} sub="cards" />
      <Stat label="Streak" value={`${streak} days`} />
      <Stat label="Accuracy" value={`${Math.round(accuracy * 100)}%`} />
    </div>
  );
};

export default StatsCards;
