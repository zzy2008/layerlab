import { useEffect, useRef, useState } from 'react';
import { groups } from '../data/groups.js';
import { lessonsFor } from '../data/search.js';
import { paintDiagram } from '../rendering/diagrams.js';
import { Icon } from './Icon.jsx';

function Diagram({group}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const paint = () => paintDiagram(el, group.id, group.color, group.tint);
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    return () => observer.disconnect();
  }, [group]);
  return <div className="diagram" style={{'--tint':group.tint,'--ink':group.color}}><canvas ref={ref} aria-hidden="true"/><span>{group.code}</span></div>;
}
export function Directory() {
  const [filter,setFilter] = useState('全部');
  const visible = groups.filter(g => filter === '全部' || (filter === '耗材设置' ? g.parent.startsWith('耗材丝设置') : g.parent.startsWith('工艺')));
  return <section className="directory">
    <div className="section-bar"><div className="section-name"><h2>设置目录</h2><span>{visible.length} 个主题</span></div>
      <div className="filters" aria-label="筛选目录">{['全部','耗材设置','工艺设置'].map(name =>
        <button key={name} aria-pressed={filter===name} onClick={() => setFilter(name)}>{name}</button>)}</div>
    </div>
    <div className="cards">{visible.map(group => <article className="card" key={group.id}>
      <a className="card-main" href={'#group/'+group.id}>
        <Diagram group={group}/><div className="card-info"><small>{group.parent}</small><h3>{group.name}</h3><p>{group.brief}</p></div>
        <span className="card-chevron"><Icon name="next"/></span>
      </a>
      <div className="chips">{lessonsFor(group.id).map(l => <a key={l.id} href={'#lesson/'+l.id}>{l.name}</a>)}</div>
    </article>)}</div>
  </section>;
}
