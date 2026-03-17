import React, { useCallback, useEffect, useState } from 'react';
import Flashcard from '../components/Flashcard';
import { scheduleSM2 } from '../utils/scheduling';
import { useSearchParams } from 'react-router-dom';
import { listCards, saveUserProgress } from '../services/firestore';
import { useAuth } from '../context/AuthContext';

const sampleCards = [
  { id: '1', question: 'What does Array.map do?', answerMd: 'Creates a new array by applying a function to each item.', tags: ['array-methods'], type: 'basic' },
  { id: '2', question: 'Fill in the blank to log every item', type: 'code', code: 'const xs = [1,2,3]\nxs.____(x => console.log(x))', blanks: [{ start: 20, end: 24, hint: 'array method' }], tags: ['array-methods'] },
  { id: '3', question: 'Explain React hooks useState', answerMd: 'useState lets you add state to function components.```js\nconst [n,setN] = useState(0)\n```', tags: ['hooks','react'], type: 'basic' },
];

const Review = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const deckId = params.get('deck');
  const [queue, setQueue] = useState(sampleCards);
  const [idx, setIdx] = useState(0);

  const current = queue[idx];

  useEffect(() => {
    (async () => {
      if (deckId) {
        try {
          const cards = await listCards(deckId);
          setQueue(cards.length ? cards : sampleCards);
        } catch {
          setQueue(sampleCards);
        }
      }
    })();
  }, [deckId]);

  const onAnswer = useCallback(async (correct) => {
    const quality = correct ? 5 : 2;
    const card = queue[idx];
    if (user && card?.id) {
      const next = scheduleSM2({}, quality);
      await saveUserProgress(user.uid, card.id, next);
    }
    setIdx((i) => Math.min(queue.length, i + 1));
  }, [queue, idx, user]);

  if (!current) {
    return (
      <div className="max-w-3xl mx-auto p-4">
        <h1 className="text-xl font-semibold">No more cards due 🎉</h1>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Review</h1>
      <Flashcard key={current.id} card={current} onAnswer={onAnswer} />
      <div className="text-sm text-gray-500">Card {idx + 1} of {queue.length}</div>
    </div>
  );
};

export default Review;
