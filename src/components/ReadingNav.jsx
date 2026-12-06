import { entryHref } from '../data/search.js';
import { Icon } from './Icon.jsx';
import './reading-nav.css';

function Neighbor({ entry, direction, compact, onNavigate }) {
  const previous = direction === 'prev';
  const label = previous ? '上一项' : '下一项';
  return <a className="reading-nav-neighbor" href={entryHref(entry)} rel={direction}
    aria-label={`${label}：${entry.name}`} onClick={event => onNavigate?.(event, entry)}>
    {previous && <Icon name="back"/>}
    <span className="reading-nav-neighbor-title">
      <span className="reading-nav-direction">{label}</span>
      {!compact && <span className="reading-nav-name">{entry.name}</span>}
    </span>
    {!previous && <Icon name="next"/>}
  </a>;
}

export function ReadingNav({
  previous, next, position, total, scopeLabel, returnHref, returnLabel,
  onReturn, onNavigate, compact = false,
}) {
  const hasNeighbors = Boolean(previous || next);
  const neighbors = hasNeighbors && <div className="reading-nav-neighbors">
    {previous && <Neighbor entry={previous} direction="prev" compact={compact} onNavigate={onNavigate}/>}
    {next && <Neighbor entry={next} direction="next" compact={compact} onNavigate={onNavigate}/>}
  </div>;

  if (compact) {
    return <nav className="reading-nav reading-nav-compact" aria-label="当前查阅进度">
      <p className="reading-nav-progress">
        <span>第 {position} / {total} 项</span>
        <span className="reading-nav-scope">{scopeLabel}</span>
      </p>
      {neighbors}
    </nav>;
  }

  return <nav className="reading-nav reading-nav-end" aria-label={hasNeighbors ? '继续查阅' : '返回来源'}>
    <div className="reading-nav-end-header">
      {hasNeighbors && <h2 className="reading-nav-heading">继续查阅</h2>}
      <a className="reading-nav-return" href={returnHref} onClick={onReturn}>{returnLabel}</a>
    </div>
    {neighbors}
  </nav>;
}
