import React, { useEffect, useState } from 'react';
import StatsCards from '../components/StatsCards';
import MasteryChart from '../components/MasteryChart';

const Dashboard = () => {
  // Placeholder stats; in a real app, query Firestore
  const [stats] = useState({ due: 0, streak: 0, accuracy: 0.0 });
  const [topicMastery] = useState({ JavaScript: 0.6, React: 0.4, CSS: 0.7 });

  useEffect(() => {
    // TODO load stats from backend
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <StatsCards due={stats.due} streak={stats.streak} accuracy={stats.accuracy} />
      <MasteryChart dataByTopic={topicMastery} />
    </div>
  );
};

export default Dashboard;
