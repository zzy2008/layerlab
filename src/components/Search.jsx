import { useState, useRef } from 'react';
import { entryHref, matchReason, searchLessons, groupFor } from '../data/search.js';
import { Icon } from './Icon.jsx';

export function Search({ value, onChange, suggestions=false, placeholder='搜索中文名、英文名或配置键' }) {
  const [active,setActive] = useState(false);
  const container = useRef(null);
  const show = suggestions && active && value.trim();
  const results = show ? searchLessons(value).slice(0,5) : [];
  function submit(event) {
    event.preventDefault();
    setActive(false);
    if (suggestions) location.hash = 'index/' + encodeURIComponent(value.trim());
  }
  return <form role="search" className="search-wrap" ref={container} onSubmit={submit}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setActive(false); }}
    onKeyDown={e => {
      if (e.key==='Escape') setActive(false);
      if (e.key==='ArrowDown' && show && e.target.tagName==='INPUT') {
        e.preventDefault(); container.current.querySelector('a')?.focus();
      }
    }}>
    <div className="search-field"><Icon name="search"/>
      <input type="search" autoComplete="off" aria-label="搜索参数" placeholder={placeholder} value={value}
        onFocus={() => setActive(true)} onChange={e => { onChange(e.target.value);setActive(true); }}/>
      {suggestions && <button type="submit" aria-label="查看全部搜索结果"><kbd>/</kbd></button>}
    </div>
    {show && <div className="suggestions">{results.length ? results.map(l =>
      <a href={entryHref(l)} key={l.id}><div><strong>{l.name}</strong>{matchReason(value,l.id) && <p className="reason">{matchReason(value,l.id)}</p>}</div><span>{groupFor(l.group).parent}</span></a>) : <p>没有匹配项，试试“层高”或“温度”。</p>}</div>}
  </form>;
}
