import React, { useMemo, useState } from 'react';
import MarkdownRenderer from './MarkdownRenderer';
import clsx from 'clsx';

// card shape: { id, question, answerMd, type: 'basic'|'code', code?: string, blanks?: Array<{start:number,end:number,hint?:string}>, imageUrl?, tags:[] }
const Flashcard = ({ card, onAnswer }) => {
  const [flipped, setFlipped] = useState(false);
  const [inputs, setInputs] = useState([]);

  const snippet = useMemo(() => {
    if (card.type !== 'code' || !card.code || !card.blanks?.length) return null;
    let masked = card.code;
    card.blanks.forEach((b, i) => {
      masked = masked.slice(0, b.start) + `___${i + 1}___` + masked.slice(b.end);
    });
    return masked;
  }, [card]);

  const handleFlip = () => setFlipped((f) => !f);
  const handleAnswer = (correct) => onAnswer?.(correct);

  return (
    <div className="card-shadow rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-3xl w-full mx-auto">
      <div className="p-6 cursor-pointer" onClick={handleFlip}>
        {!flipped ? (
          <div>
            <div className="text-sm text-gray-500 mb-2">Tap to flip</div>
            <h2 className="text-xl font-semibold">{card.question}</h2>
            {card.imageUrl && (
              <img alt="" src={card.imageUrl} className="mt-4 rounded-lg max-h-64 object-contain" />
            )}
            {card.type === 'code' && snippet && (
              <pre className="mt-4 bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto text-sm">
                <code>{snippet}</code>
              </pre>
            )}
            {card.tags?.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {card.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 text-xs rounded bg-primary-100 dark:bg-primary-800/40 text-primary-700 dark:text-primary-200">#{t}</span>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div>
            {card.type === 'code' && card.blanks?.length ? (
              <div className="space-y-3">
                {card.blanks.map((b, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <label className="text-sm text-gray-500">Blank {i + 1}{b.hint ? ` (${b.hint})` : ''}</label>
                    <input
                      className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
                      value={inputs[i] || ''}
                      onChange={(e) => {
                        const next = inputs.slice();
                        next[i] = e.target.value;
                        setInputs(next);
                      }}
                    />
                  </div>
                ))}
                <div className="text-xs text-gray-500">Tip: click the card to hide/show.</div>
              </div>
            ) : (
              <MarkdownRenderer content={card.answerMd || ''} />
            )}
          </div>
        )}
      </div>
      <div className={clsx('border-t border-gray-200 dark:border-gray-700 p-4 flex justify-between', flipped ? 'opacity-100' : 'opacity-70')}
      >
        <button onClick={() => handleAnswer(false)} className="px-4 py-2 rounded bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-200 hover:opacity-90">I got it wrong</button>
        <button onClick={() => handleAnswer(true)} className="px-4 py-2 rounded bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-200 hover:opacity-90">I got it right</button>
      </div>
    </div>
  );
};

export default Flashcard;
