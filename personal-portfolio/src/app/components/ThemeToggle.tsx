'use client';

import { useTheme } from 'next-themes';
import { ui } from '../content';

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // Both labels are rendered and CSS shows one, so the server never has to know the theme.
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <span className="when-light">{ui.theme.toDark}</span>
      <span className="when-dark">{ui.theme.toLight}</span>
    </button>
  );
}
