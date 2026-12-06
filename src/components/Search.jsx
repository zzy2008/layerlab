import { useId, useRef, useState } from 'react';
import { entryHref, matchReason, searchLessons, groupFor } from '../data/search.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icon } from './Icon.jsx';

export function Search({ value, onChange, suggestions=false, initialActive=false, onOpenSuggestion, placeholder='搜索中文名、英文名或配置键' }) {
  const [active, setActive] = useState(initialActive);
  const input = useRef(null);
  const panel = useRef(null);
  const panelId = useId();
  const show = Boolean(suggestions && active && value.trim());
  const results = show ? searchLessons(value).slice(0, 5) : [];

  function submit(event) {
    event.preventDefault();
    setActive(false);
    if (suggestions) location.hash = value.trim() ? 'index/' + encodeURIComponent(value.trim()) : 'index';
  }

  function navigateSuggestions(event) {
    if (!show || event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      input.current.focus();
      setActive(false);
      return;
    }
    if (!results.length || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    const links = [...panel.current.querySelectorAll('a')];
    const current = links.indexOf(event.target);
    if (current === -1 && event.target !== input.current) return;
    event.preventDefault();
    if (current === 0 && event.key === 'ArrowUp') {
      input.current.focus();
    } else {
      const next = event.key === 'ArrowDown' ? Math.min(current + 1, links.length - 1)
        : current === -1 ? links.length - 1 : current - 1;
      links[next].focus();
    }
  }
  return <form role="search" className="search-wrap" onSubmit={submit}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(false); }}
    onKeyDown={navigateSuggestions}>
    <div className="search-field"><span className={suggestions ? "search-leading search-leading-submittable" : "search-leading"}><Icon name="search"/></span>
      <Input ref={input} type="search" autoComplete="off" aria-label="搜索参数" placeholder={placeholder} value={value}
        aria-controls={show ? panelId : undefined}
        onFocus={() => setActive(true)} onClick={() => setActive(true)}
        onChange={event => { onChange(event.target.value); setActive(true); }}/>
      {suggestions && <Button type="submit" variant="ghost" size="icon" aria-label="查看全部搜索结果">
        {!value.trim() && <kbd title="按 / 聚焦搜索">/</kbd>}
        <span className="search-submit-icon"><Icon name={value.trim() ? 'next' : 'search'}/></span>
      </Button>}
    </div>
    {show && <div className="suggestions" id={panelId} ref={panel}>{results.length ? results.map(entry => {
      const reason = matchReason(value, entry.id);
      return <a href={entryHref(entry)} key={entry.id} data-reading-focus={'suggestion-' + entry.id}
        onClick={event => onOpenSuggestion?.(event, entry, results)}>
        <div><strong>{entry.name}</strong>{reason && <p className="reason">{reason}</p>}</div>
        <span>{groupFor(entry.group).name}</span><Icon name="next"/>
      </a>;
    }) : <p role="status">没有匹配项，试试“层高”或“温度”。</p>}</div>}
  </form>;
}
