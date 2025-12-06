import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listPublicDecks } from '../services/firestore';

const PublicExplore = () => {
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState('');
  const [decks, setDecks] = useState([]);
  useEffect(() => {
    listPublicDecks().then(setDecks).catch(() => setDecks([]));
  }, []);
  const filtered = decks.filter((d)=> (category ? d.category===category : true) && (tag ? ((d.tags||[]).join(' ').toLowerCase().includes(tag.toLowerCase()) || d.name.toLowerCase().includes(tag.toLowerCase())) : true));
  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Explore Decks</h1>
      <div className="flex gap-2">
        <input value={category} onChange={(e)=>setCategory(e.target.value)} placeholder="Category" className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" />
        <input value={tag} onChange={(e)=>setTag(e.target.value)} placeholder="Tag or keyword" className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {filtered.map((d)=>(
          <Link key={d.id} to={`/decks/${d.id}`} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 card-shadow">
            <div className="font-medium">{d.name}</div>
            <div className="text-sm text-gray-500">{d.category} · {d.votes} votes</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PublicExplore;
