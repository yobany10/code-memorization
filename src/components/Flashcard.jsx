import React, { useEffect, useMemo, useRef, useState } from 'react';
import MarkdownRenderer from './MarkdownRenderer';
import clsx from 'clsx';
import { executeJavaScript } from '../utils/executeJavaScript';

// card shape: { id, question, answerMd, type: 'basic'|'code', code?: string, blanks?: Array<{start:number,end:number,hint?:string}>, imageUrl?, tags:[] }
const emptyExecution = {
  logs: [],
  result: null,
  error: null,
  timedOut: false,
};

const Flashcard = ({ card, onAnswer }) => {
  const [flipped, setFlipped] = useState(false);
  const [inputs, setInputs] = useState([]);
  const [isPracticeOpen, setIsPracticeOpen] = useState(false);
  const [practiceCode, setPracticeCode] = useState('');
  const [execution, setExecution] = useState(emptyExecution);
  const [isRunning, setIsRunning] = useState(false);
  const isMountedRef = useRef(true);

  const snippet = useMemo(() => {
    if (card.type !== 'code' || !card.code || !card.blanks?.length) return null;
    let masked = card.code;
    card.blanks.forEach((b, i) => {
      masked = masked.slice(0, b.start) + `___${i + 1}___` + masked.slice(b.end);
    });
    return masked;
  }, [card]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleFlip = () => setFlipped((f) => !f);
  const handleAnswer = (correct) => onAnswer?.(correct);
  const stopFlip = (event) => event.stopPropagation();

  const handleRunPractice = async () => {
    if (!practiceCode.trim() || isRunning) return;
    setIsRunning(true);
    setExecution(emptyExecution);

    try {
      const nextExecution = await executeJavaScript(practiceCode);

      if (!isMountedRef.current) return;

      setExecution(nextExecution);
    } catch (error) {
      if (!isMountedRef.current) return;

      setExecution({
        ...emptyExecution,
        error: error instanceof Error ? error.message : 'Execution failed.',
      });
    } finally {
      if (isMountedRef.current) {
        setIsRunning(false);
      }
    }
  };

  const handleClearPractice = (event) => {
    event.stopPropagation();
    setPracticeCode('');
    setExecution(emptyExecution);
  };

  const hasOutput = execution.logs.length || execution.result !== null || execution.error;

  const practicePanel = (
    <div className="mt-6 rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/80 dark:bg-sky-950/30 p-4" onClick={stopFlip}>
      <button
        type="button"
        onClick={() => setIsPracticeOpen((open) => !open)}
        className="w-full flex items-center justify-between text-left text-sm font-medium text-sky-900 dark:text-sky-100"
      >
        <span>Practice this in JavaScript</span>
        <span className="text-xs uppercase tracking-wide text-sky-700 dark:text-sky-300">{isPracticeOpen ? 'Hide' : 'Open'}</span>
      </button>

      {isPracticeOpen ? (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-sky-800/80 dark:text-sky-200/80">Runs in an isolated worker with no access to the app or DOM.</p>
          <textarea
            aria-label="JavaScript practice editor"
            className="w-full min-h-32 rounded-lg border border-sky-200 dark:border-sky-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm"
            placeholder="const arr = [1, 2];\nconsole.log(arr.push(100));\narr"
            spellCheck={false}
            value={practiceCode}
            onChange={(event) => setPracticeCode(event.target.value)}
          />
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-sky-800/80 dark:text-sky-200/80">Console output and the last expression result appear below.</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearPractice}
                className="px-3 py-2 rounded bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-700 text-sm text-sky-900 dark:text-sky-100 hover:opacity-90"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleRunPractice}
                disabled={!practiceCode.trim() || isRunning}
                className="px-3 py-2 rounded bg-sky-600 text-white text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRunning ? 'Running...' : 'Run'}
              </button>
            </div>
          </div>

          {hasOutput ? (
            <div className="rounded-lg bg-slate-950 text-slate-100 p-3 text-sm font-mono space-y-2">
              {execution.logs.map((entry, index) => (
                <div key={`${entry.level}-${index}`} className={clsx('whitespace-pre-wrap break-words', entry.level === 'error' ? 'text-red-300' : entry.level === 'warn' ? 'text-amber-300' : 'text-slate-100')}>
                  <span className="mr-2 text-slate-500">{entry.level}</span>
                  <span>{entry.text}</span>
                </div>
              ))}
              {execution.result !== null ? (
                <div className="whitespace-pre-wrap break-words text-emerald-300">
                  <span className="mr-2 text-slate-500">result</span>
                  <span>{execution.result}</span>
                </div>
              ) : null}
              {execution.error ? (
                <div className="whitespace-pre-wrap break-words text-red-300">
                  <span className="mr-2 text-slate-500">error</span>
                  <span>{execution.error}</span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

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
              <div className="space-y-4">
                <div className="space-y-3" onClick={stopFlip}>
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
                </div>
                <div className="text-xs text-gray-500">Tip: click the card to hide/show.</div>
                {practicePanel}
              </div>
            ) : (
              <div className="space-y-4">
                <MarkdownRenderer content={card.answerMd || ''} />
                {practicePanel}
              </div>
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
