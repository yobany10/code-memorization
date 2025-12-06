import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Review from './pages/Review';
import Decks from './pages/Decks';
import DeckDetail from './pages/DeckDetail';
import EditDeck from './pages/EditDeck';
import DeckEditor from './pages/DeckEditor';
import PublicExplore from './pages/PublicExplore';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import CardEditor from './pages/CardEditor';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/review" element={<Review />} />
            <Route path="/decks" element={<Decks />} />
            <Route path="/decks/new" element={<EditDeck />} />
            <Route path="/decks/:id" element={<DeckDetail />} />
            <Route path="/decks/:id/edit" element={<DeckEditor />} />
            <Route path="/decks/:id/cards/new" element={<CardEditor />} />
            <Route path="/public" element={<PublicExplore />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
