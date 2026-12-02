import { useEffect, useRef } from 'react';
import { domains, groupsFor } from '../data/groups.js';
import { groupFor, searchLessons } from '../data/search.js';
import { paintDiagram } from '../rendering/diagrams.js';
import { Icon } from './Icon.jsx';

function Diagram({domain}) {
  const ref = useRef(null);
  const group = groupFor(domain.diagram);
  useEffect(() => {
    const canvas = ref.current;
    const observer = new ResizeObserver(() => paintDiagram(canvas, group.id, group.color, group.tint));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [group]);
  return <div className="diagram" style={{'--tint':group.tint,'--ink':group.color}}>
    <canvas ref={ref} aria-hidden="true"/><span>{domain.code}</span>
  </div>;
}

export function Directory() {
  return <section className="directory" aria-labelledby="directory-title">
    <div className="section-bar"><h2 id="directory-title">设置目录</h2><a className="text-link" href="#index">全部参数索引 ›</a></div>
    <div className="domain-cards">{domains.map(domain => <article className="card" key={domain.id}>
      <a className="card-main" href={'#'+domain.id}>
        <Diagram domain={domain}/><div className="card-info">
          <small>{groupsFor(domain.id).length} 个分组 · {searchLessons('',undefined,domain.id).length} 项参数</small>
          <h3>{domain.name} <Icon name="next"/></h3><p>{domain.brief}</p>
        </div>
      </a>
      <div className="chips">{groupsFor(domain.id).map(group =>
        <a key={group.id} href={'#group/'+group.id}>{group.name}</a>)}</div>
    </article>)}</div>
  </section>;
}
