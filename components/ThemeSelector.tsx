
import React from 'react';
import { Theme } from '../types';
import { THEMES, THEME_ICONS } from '../constants';

interface ThemeSelectorProps {
  selectedTheme: Theme;
  onSelectTheme: (theme: Theme) => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ selectedTheme, onSelectTheme }) => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-2">
      {THEMES.map((theme) => (
        <button
          key={theme}
          onClick={() => onSelectTheme(theme)}
          className={`
            flex items-center space-x-2 px-3 py-1.5 text-sm font-semibold rounded-full transition-all duration-300 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500
            ${selectedTheme === theme 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
            }
          `}
        >
          {THEME_ICONS[theme]}
          <span>{theme}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeSelector;
