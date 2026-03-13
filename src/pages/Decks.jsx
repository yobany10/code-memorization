import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listUserDecks, createDeck, deleteDeck } from '../services/firestore';
import { useAuth } from '../context/AuthContext';

const Decks = () => {
  const [myDecks, setMyDecks] = useState([]);
  const { user } = useAuth();
  
  useEffect(() => {
    listUserDecks(user?.uid).then(setMyDecks).catch(()=>setMyDecks([]));
  }, [user]);

  const onCreate = async () => {
    if (!user) return;
    const id = await createDeck({ name: 'New Deck', category: 'General', ownerId: user.uid, tags: [] });
    const decks = await listUserDecks(user.uid);
    setMyDecks(decks);
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this deck?')) return;
    await deleteDeck(id);
    setMyDecks((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Decks</h1>
        <button onClick={onCreate} className="px-3 py-2 rounded bg-primary-600 text-white">New deck</button>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {myDecks.map((d) => (
          <div key={d.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 card-shadow">
            <Link to={`/decks/${d.id}`} className="font-medium hover:underline">{d.name}</Link>
            <div className="text-sm text-gray-500">{d.category} · {d.votes} votes {d.public? '· Public' : ''}</div>
            <div className="mt-2 flex items-center gap-3">
              <Link to={`/decks/${d.id}/edit`} className="text-sm text-primary-600 hover:underline">Edit</Link>
              <button onClick={() => onDelete(d.id)} className="text-sm text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Decks;
