import { useEffect, useLayoutEffect, useState } from 'react';

const storageKey = 'layerlab-theme';
const systemDarkQuery = '(prefers-color-scheme: dark)';

export function ThemeSwitch() {
  const [preference, setPreference] = useState(() => document.documentElement.dataset.themePreference || 'system');

  useLayoutEffect(() => {
    const systemDark = preference === 'system' ? window.matchMedia?.(systemDarkQuery) : undefined;
    const { dataset } = document.documentElement;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    function applyTheme() {
      const systemTheme = systemDark?.matches ? 'dark' : 'light';
      const theme = preference === 'system' ? systemTheme : preference;
      dataset.theme = theme;
      themeColor.content = theme === 'dark' ? '#201e1b' : '#f8f5ee';
    }

    dataset.themePreference = preference;
    systemDark?.addEventListener('change', applyTheme);
    applyTheme();
    return () => systemDark?.removeEventListener('change', applyTheme);
  }, [preference]);

  useEffect(() => {
    function syncPreference(event) {
      if (event.key !== null && event.key !== storageKey) return;
      if (event.storageArea === localStorage) {
        const saved = event.newValue;
        setPreference(saved === 'light' || saved === 'dark' ? saved : 'system');
      }
    }
    window.addEventListener('storage', syncPreference);
    return () => window.removeEventListener('storage', syncPreference);
  }, []);

  function changePreference(event) {
    const next = event.target.value;
    setPreference(next);
    try {
      if (next === 'system') localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch { /* Keep the preference for this page when storage is unavailable. */ }
  }

  return <select className="theme-switch" aria-label="外观主题" value={preference} onChange={changePreference}>
    <option value="system">跟随系统</option>
    <option value="light">浅色</option>
    <option value="dark">深色</option>
  </select>;
}
