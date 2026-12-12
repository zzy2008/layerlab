import { entries, entryHref } from '../data/search.js';
import { Icon } from './Icon.jsx';

export function RelatedEntry({ id, onNavigate }) {
  const entry = entries.find(item => item.id === id);
  if (!entry) return null;
  const label = entry.choices ? '关联演示' : '关联参数';
  return <div className="related-entry"><a href={entryHref(entry)} aria-label={`${label} · ${entry.name}`}
    onClick={event => onNavigate(event, entry)}><span>{label}</span><strong>{entry.name}</strong><Icon name="next"/></a></div>;
}
