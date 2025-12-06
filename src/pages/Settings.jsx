import React from 'react';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { theme, toggle } = useTheme();
  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <div className="p-4 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Theme</div>
            <div className="text-sm text-gray-500">Current: {theme}</div>
          </div>
          <button onClick={toggle} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700">Toggle theme</button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
