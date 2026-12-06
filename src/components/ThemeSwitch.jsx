import { useSyncExternalStore } from 'react';

export function ThemeSwitch() {
  const { subscribe, getPreference, setPreference } = window.layerlabTheme;
  const preference = useSyncExternalStore(subscribe, getPreference);
  return <select className="theme-switch" aria-label="外观主题" value={preference}
    onChange={event => setPreference(event.target.value)}>
    <option value="system">跟随系统</option>
    <option value="light">浅色</option>
    <option value="dark">深色</option>
  </select>;
}
