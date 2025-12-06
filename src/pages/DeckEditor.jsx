import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDeck, updateDeck } from '../services/firestore';

const DeckEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    (async () => {
      const deck = await getDeck(id);
      if (deck) {
        setName(deck.name || '');
        setCategory(deck.category || '');
        setTagsText((deck.tags || []).join(','));
        setIsPublic(!!deck.public);
      }
    })();
  }, [id]);

  const onSave = async () => {
    const tags = tagsText.split(',').map((t)=>t.trim()).filter(Boolean);
    await updateDeck(id, { name, category, tags, public: isPublic });
    navigate(`/decks/${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Edit Deck</h1>
      <div>
        <label className="block text-sm font-medium mb-1">Deck Name</label>
        <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Deck name" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Category</label>
        <input value={category} onChange={(e)=>setCategory(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Category" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Tags</label>
        <input value={tagsText} onChange={(e)=>setTagsText(e.target.value)} className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" placeholder="Tags (comma separated)" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isPublic} onChange={(e)=>setIsPublic(e.target.checked)} /> Share publicly
      </label>
      <div className="flex gap-2">
        <button onClick={onSave} className="px-3 py-2 rounded bg-primary-600 text-white">Save</button>
      </div>
    </div>
  );
};

export default DeckEditor;
