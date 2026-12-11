import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'jt_theme';

// The current theme lives on <html data-bs-theme="light|dark">.
// Bootstrap 5.3 reads that attribute and switches all its colors.
// (index.html sets it before React loads, so there's no white flash.)
const readTheme = () => document.documentElement.getAttribute('data-bs-theme') || 'light';

export default function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  // Keep every useTheme() user in sync (e.g. if two toggles are on screen).
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(readTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    const next = readTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-bs-theme', next);
    localStorage.setItem(STORAGE_KEY, next); // remember the choice
  }, []);

  return { theme, toggleTheme };
}
