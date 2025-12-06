import React, { useState } from 'react';

const EditDeck = () => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">New Deck</h1>
      <div className="space-y-3">
        <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Deck name" />
        <input value={category} onChange={(e)=>setCategory(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Category (e.g., React, JS)" />
        <input value={tags} onChange={(e)=>setTags(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Tags (comma separated)" />
        <button className="px-3 py-2 rounded bg-primary-600 text-white">Save</button>
      </div>
    </div>
  );
};

export default EditDeck;
