import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

// The server cannot know the stored theme. React does not patch mismatched
// attributes during hydration, so report no theme until after mount.
export function useMountedTheme() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return { theme: mounted ? theme : undefined, setTheme };
}
