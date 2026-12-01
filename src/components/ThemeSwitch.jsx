import { useState } from 'react';
import { Icon } from './Icon.jsx';

export function ThemeSwitch() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  const next = theme === 'light' ? 'dark' : 'light';
  const label = next === 'light' ? '切换到浅色主题' : '切换到深色主题';
  function toggle() {
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]').content = next === 'dark' ? '#111815' : '#f3f5f2';
    try { localStorage.setItem('layerlab-theme', next); } catch { /* Session-only preference. */ }
    setTheme(next);
  }
  return <button type="button" className="theme-switch" onClick={toggle} aria-label={label} title={label}><Icon name={next === 'light' ? 'sun' : 'moon'}/></button>;
}
