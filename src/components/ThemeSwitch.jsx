import { useSyncExternalStore } from 'react';
import { Icon } from './Icon.jsx';

export function ThemeSwitch() {
  const { subscribe, getPreference, setPreference } = window.layerlabTheme;
  const preference = useSyncExternalStore(subscribe, getPreference);
  const icon = { system: 'monitor', light: 'sun', dark: 'moon' }[preference];
  return <label className="theme-control">
    <Icon name={icon}/>
    <select className="theme-switch" aria-label="外观主题" value={preference}
      onChange={event => setPreference(event.target.value)}>
      <option value="system">跟随系统</option>
      <option value="light">浅色</option>
      <option value="dark">深色</option>
    </select>
    <Icon name="down"/>
  </label>;
}
