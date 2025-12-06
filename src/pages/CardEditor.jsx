import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { addCard } from '../services/firestore';

const CardEditor = () => {
  const { id: deckId } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const [answerMd, setAnswerMd] = useState('');
  const [type, setType] = useState('basic');
  const [code, setCode] = useState('');
  const [blanksText, setBlanksText] = useState('');
  const [tagsText, setTagsText] = useState('');

  const onSave = async () => {
    const blanks = blanksText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((pair) => {
        const [start, end, hint] = pair.split(':');
        return { start: Number(start), end: Number(end), hint };
      });
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    await addCard(deckId, { question, answerMd, type, code, blanks, tags });
    navigate(`/decks/${deckId}`);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Add Card</h1>
      <input 
        value={question} 
        onChange={(e)=>setQuestion(e.target.value)} 
        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" 
        placeholder="Question" 
      />
      <textarea 
        value={answerMd} 
        onChange={(e)=>setAnswerMd(e.target.value)} 
        rows={6} 
        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" 
        placeholder="Answer (Markdown)" 
      />
      <div className="flex gap-2 items-center">
        <label className="text-sm text-gray-500">Type</label>
        <select 
          value={type} 
          onChange={(e)=>setType(e.target.value)} 
          className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
        >
          <option value="basic">Basic</option>
          <option value="code">Code Snippet</option>
        </select>
      </div>
      {type === 'code' && (
        <>
          <textarea 
            value={code} 
            onChange={(e)=>setCode(e.target.value)} 
            rows={6} 
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" 
            placeholder="Code" 
          />
          <input 
            value={blanksText} 
            onChange={(e)=>setBlanksText(e.target.value)} 
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" 
            placeholder="Blanks (start:end:hint, comma separated)" 
          />
        </>
      )}
      <input 
        value={tagsText} 
        onChange={(e)=>setTagsText(e.target.value)} 
        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900" 
        placeholder="Tags (comma separated)" 
      />
      <div className="flex gap-2">
        <button onClick={onSave} className="px-3 py-2 rounded bg-primary-600 text-white">Save</button>
      </div>
    </div>
  );
};

export default CardEditor;
