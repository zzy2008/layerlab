import { useEffect, useRef } from 'react';
import { domains, groups, groupsFor } from '../data/groups.js';
import { entries, entryHref } from '../data/search.js';
import { paintDiagram } from '../rendering/diagrams.js';
import { Icon } from './Icon.jsx';

const featuredIds = {
  filament: ['nozzle', 'bed', 'flowRatio', 'volume'],
  cooling: ['fan', 'initialFan', 'overhangFan', 'coolingFloor'],
  retraction: ['retractLength', 'retractSpeedOverride', 'retractZHop', 'wipeOnRetract'],
  quality: ['layer', 'initialHeight', 'seam', 'outerWidth'],
  strength: ['walls', 'top', 'density', 'pattern'],
  speed: ['firstSpeed', 'outerSpeed', 'infillSpeed', 'travelRate'],
  support: ['support', 'gap', 'supportAngle', 'plateSupportOnly'],
  adhesion: ['brim', 'brimType', 'skirtLoops', 'vaseMode'],
};

const entriesByGroup = new Map(groups.map(group => [
  group.id, entries.filter(entry => entry.group === group.id),
]));
const totalsByDomain = Object.fromEntries(domains.map(domain => [domain.id,
  groupsFor(domain.id).reduce((count, group) => count + (entriesByGroup.get(group.id)?.length || 0), 0),
]));

function ParameterLinks({ items }) {
  return <ul className="directory-parameters">{items.map(entry =>
    <li key={entry.id}><a href={entryHref(entry)}>{entry.name}<Icon name="next"/></a></li>
  )}</ul>;
}

function DirectoryGroup({ group }) {
  const groupEntries = entriesByGroup.get(group.id) || [];
  const featured = (featuredIds[group.id] || []).map(id => groupEntries.find(entry => entry.id === id)).filter(Boolean);
  const shown = featured.length ? featured : groupEntries.slice(0, 4);
  const remaining = groupEntries.filter(entry => !shown.includes(entry));
  const title = 'home-group-' + group.id;
  return <section className="directory-group" aria-labelledby={title}>
    <div className="directory-group-heading">
      <h3 id={title}><a href={'#group/' + group.id}>{group.name}</a></h3>
      <span>{groupEntries.length} 项</span>
    </div>
    <ParameterLinks items={shown}/>
    {remaining.length > 0 && <details className="directory-more">
      <summary>
        <span className="directory-expand">展开其余 {remaining.length} 项</span>
        <span className="directory-collapse">收起其余 {remaining.length} 项</span>
        <Icon name="next"/>
      </summary>
      <ParameterLinks items={remaining}/>
    </details>}
  </section>;
}

function DirectoryIllustration({ kind }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const render = () => {
      const style = getComputedStyle(canvas);
      paintDiagram(canvas, kind, style.color, style.backgroundColor);
    };
    const size = new ResizeObserver(render);
    const theme = new MutationObserver(render);
    size.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { size.disconnect(); theme.disconnect(); };
  }, [kind]);
  return <canvas className="directory-illustration" ref={ref} aria-hidden="true"/>;
}

function DirectoryColumn({ domain }) {
  const groups = groupsFor(domain.id);
  const title = 'home-title-' + domain.id;
  return <section id={'home-' + domain.id} className={'directory-column directory-' + domain.id}
    tabIndex={-1} aria-labelledby={title}>
    <div className="directory-column-heading">
      <h2 id={title}><a href={'#' + domain.id}><Icon name={domain.icon}/>{domain.name}</a></h2>
      <DirectoryIllustration kind={domain.diagram}/>
      <small>{groups.length} 组 · {totalsByDomain[domain.id]} 项参数</small>
    </div>
    {groups.map(group => <DirectoryGroup key={group.id} group={group}/>)}
  </section>;
}

export function Directory({ children }) {
  return <section className="directory" aria-label="设置目录">
    <nav className="directory-nav" aria-label="跳到首页目录分栏">
      {domains.map(domain => <a key={domain.id} className={'directory-' + domain.id} href={'#home-' + domain.id}
        aria-label={domain.name} aria-describedby={'home-count-' + domain.id}>
        <span><Icon name={domain.icon}/>{domain.name}</span>
        <small id={'home-count-' + domain.id}>{totalsByDomain[domain.id]} 项</small>
      </a>)}
      <a className="directory-index" href="#index">全部参数<Icon name="next"/></a>
    </nav>
    <div className="directory-columns">
      {domains.map(domain => <DirectoryColumn key={domain.id} domain={domain}/>)}
      {children}
    </div>
  </section>;
}
