import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDeck, listCards, updateCard, updateDeck, deleteCard } from '../services/firestore';

const serializeBlanks = (blanks = []) =>
  blanks
    .map((blank) => [blank.start, blank.end, blank.hint || ''].join(':'))
    .join(',');

const parseBlanks = (blanksText) =>
  blanksText
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [start, end, ...hintParts] = part.split(':');
      return {
        start: Number(start),
        end: Number(end),
        hint: hintParts.join(':').trim(),
      };
    })
    .filter((blank) => Number.isFinite(blank.start) && Number.isFinite(blank.end));

const DeckEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [cards, setCards] = useState([]);

  useEffect(() => {
    (async () => {
      const [deck, deckCards] = await Promise.all([getDeck(id), listCards(id)]);
      if (deck) {
        setName(deck.name || '');
        setCategory(deck.category || '');
        setTagsText((deck.tags || []).join(','));
        setIsPublic(!!deck.public);
      }

      setCards(
        deckCards.map((card) => ({
          ...card,
          tagsText: (card.tags || []).join(','),
          blanksText: serializeBlanks(card.blanks || []),
        }))
      );
    })();
  }, [id]);

  const onCardChange = (cardId, field, value) => {
    setCards((current) =>
      current.map((card) => (card.id === cardId ? { ...card, [field]: value } : card))
    );
  };

  const onDeleteCard = async (cardId) => {
    if (!window.confirm('Delete this card? This cannot be undone.')) return;
    await deleteCard(id, cardId);
    setCards((current) => current.filter((card) => card.id !== cardId));
  };

  const onSave = async () => {
    const tags = tagsText.split(',').map((t)=>t.trim()).filter(Boolean);
    await updateDeck(id, { name, category, tags, public: isPublic });

    await Promise.all(
      cards.map((card) =>
        updateCard(id, card.id, {
          question: card.question || '',
          answerMd: card.answerMd || '',
          type: card.type || 'basic',
          code: card.type === 'code' ? card.code || '' : '',
          blanks: card.type === 'code' ? parseBlanks(card.blanksText || '') : [],
          tags: (card.tagsText || '')
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        })
      )
    );

    navigate(`/decks/${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <div className="space-y-4">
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
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Cards</h2>
          <span className="text-sm text-gray-500">{cards.length} total</span>
        </div>

        {!cards.length && (
          <div className="rounded border border-dashed border-gray-300 dark:border-gray-700 p-4 text-sm text-gray-500">
            This deck has no cards yet.
          </div>
        )}

        {cards.map((card, index) => (
          <div key={card.id} className="space-y-3 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-gray-500">Card {index + 1}</div>
              <button
                type="button"
                className="text-xs px-2 py-1 rounded bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800"
                onClick={() => onDeleteCard(card.id)}
                title="Delete card"
              >
                Delete
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Question</label>
              <input
                value={card.question || ''}
                onChange={(e) => onCardChange(card.id, 'question', e.target.value)}
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                placeholder="Question"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Answer</label>
              <textarea
                value={card.answerMd || ''}
                onChange={(e) => onCardChange(card.id, 'answerMd', e.target.value)}
                rows={5}
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                placeholder="Answer (Markdown)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={card.type || 'basic'}
                onChange={(e) => onCardChange(card.id, 'type', e.target.value)}
                className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
              >
                <option value="basic">Basic</option>
                <option value="code">Code Snippet</option>
              </select>
            </div>
            {card.type === 'code' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Code</label>
                  <textarea
                    value={card.code || ''}
                    onChange={(e) => onCardChange(card.id, 'code', e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                    placeholder="Code"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Blanks</label>
                  <input
                    value={card.blanksText || ''}
                    onChange={(e) => onCardChange(card.id, 'blanksText', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                    placeholder="Blanks (start:end:hint, comma separated)"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Tags</label>
              <input
                value={card.tagsText || ''}
                onChange={(e) => onCardChange(card.id, 'tagsText', e.target.value)}
                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                placeholder="Tags (comma separated)"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={onSave} className="px-3 py-2 rounded bg-primary-600 text-white">Save</button>
      </div>
    </div>
  );
};

export default DeckEditor;
