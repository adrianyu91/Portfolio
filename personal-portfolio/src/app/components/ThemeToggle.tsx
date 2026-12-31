'use client';

import { useMountedTheme } from '../hooks/useMountedTheme';

export default function ThemeToggle() {
  const { theme, setTheme } = useMountedTheme();

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-md border border-gray-500 dark:border-gray-300"
    >
      {theme === 'dark' ? 'Light theme' : 'Dark theme'}
    </button>
  );
}
