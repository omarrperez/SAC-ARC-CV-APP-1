
import React from 'react';

interface ThemeToggleProps {
  isDark: boolean;
  toggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, toggle }) => {
  return (
    <button 
      onClick={toggle}
      className="fixed bottom-4 right-4 z-[100] size-12 rounded-full bg-primary text-white dark:bg-accent dark:text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110"
      title="Cambiar Modo"
    >
      <span className="material-symbols-outlined">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
};

export default ThemeToggle;
