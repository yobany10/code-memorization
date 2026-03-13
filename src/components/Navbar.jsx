import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, login, logout } = useAuth();
  const { theme, toggle } = useTheme();
  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold text-primary-600 dark:text-primary-300">Code Memorization</Link>
        <nav className="flex items-center gap-4 text-sm">
          <NavLink to="/review" className={({isActive})=> isActive? 'text-primary-600' : 'text-gray-600 dark:text-gray-300'}>Review</NavLink>
          <NavLink to="/decks" className={({isActive})=> isActive? 'text-primary-600' : 'text-gray-600 dark:text-gray-300'}>My Decks</NavLink>
          <NavLink to="/public" className={({isActive})=> isActive? 'text-primary-600' : 'text-gray-600 dark:text-gray-300'}>Explore</NavLink>
          <NavLink to="/settings" className={({isActive})=> isActive? 'text-primary-600' : 'text-gray-600 dark:text-gray-300'}>Settings</NavLink>
          <button onClick={toggle} className="px-2 py-1 rounded border border-gray-300 dark:border-gray-700">{theme==='dark'?'Light':'Dark'}</button>
          {user ? (
            <button onClick={logout} className="px-3 py-1.5 rounded bg-gray-900 text-white dark:bg-white dark:text-gray-900">Sign out</button>
          ) : (
            <button onClick={login} className="px-3 py-1.5 rounded bg-primary-600 text-white">Sign in</button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
