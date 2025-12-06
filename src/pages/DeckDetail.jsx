import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDeck, listCards, upvoteDeck, updateDeck } from '../services/firestore';
import { useAuth } from '../context/AuthContext';

const DeckDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [deck, setDeck] = useState(null);
  const [cards, setCards] = useState([]);
  useEffect(() => {
    (async () => {
      const d = await getDeck(id);
      setDeck(d);
      const cs = await listCards(id);
      setCards(cs);
    })();
  }, [id]);
  const onUpvote = async () => {
    if (!user) return;
    await upvoteDeck(user.uid, id);
    const d = await getDeck(id);
    setDeck(d);
  };
  const onToggleShare = async () => {
    if (!deck) return;
    await updateDeck(id, { public: !deck.public });
    const d = await getDeck(id);
    setDeck(d);
  };
  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
    {deck && (
    <div className="flex items-center justify-between">
        <div>
      <h1 className="text-2xl font-semibold">{deck.name}</h1>
      <div className="text-sm text-gray-500">{deck.category} · {deck.votes} votes {deck.public? '· Public' : ''}</div>
        </div>
        <div className="flex gap-2">
      <button onClick={onToggleShare} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700">{deck.public? 'Make private' : 'Share publicly'}</button>
      <button onClick={onUpvote} className="px-3 py-2 rounded bg-primary-600 text-white">Upvote</button>
        </div>
    </div>
    )}
    <p className="text-gray-600 dark:text-gray-300">{deck?.description}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.id} className="p-3 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="font-medium">{c.question}</div>
            <div className="text-xs text-gray-500">{c.tags?.map((t)=>`#${t}`).join(' ')}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {deck && (
          <>
            <Link to={`/review?deck=${deck.id}`} className="px-3 py-2 rounded bg-gray-900 text-white dark:bg-white dark:text-gray-900">Review this deck</Link>
            <Link to={`/decks/${deck.id}/edit`} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700">Edit deck</Link>
            <Link to={`/decks/${deck.id}/cards/new`} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700">Add card</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default DeckDetail;
