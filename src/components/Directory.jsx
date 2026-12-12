import { useState } from 'react';
import { domains, groups, groupsFor } from '../data/groups.js';
import { entries, entryHref } from '../data/search.js';
import { FoldoutIndex, FolioLink, ParameterRow } from '@/components/folio';
import { Icon } from './Icon.jsx';
import { DomainMark } from './DomainMark.jsx';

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

export function directoryEntriesFor(groupId) {
  const groupEntries = entriesByGroup.get(groupId);
  const featured = (featuredIds[groupId] ?? []).map(id => groupEntries.find(entry => entry.id === id)).filter(Boolean);
  return [...featured, ...groupEntries.filter(entry => !featured.includes(entry))];
}

function DirectoryGroup({ group, expanded, onExpand, onOpenEntry }) {
  const ordered = directoryEntriesFor(group.id);
  const title = 'home-group-' + group.id;
  return <section className="directory-group" aria-labelledby={title}>
    <FoldoutIndex items={ordered} initialOpen={expanded} onOpenChange={onExpand}
      heading={<div className="directory-group-heading">
        <Icon name={group.id}/>
        <h3 id={title}><FolioLink href={'#group/' + group.id} aria-label={group.name}>
          {group.id === 'retraction' ? <><span className="directory-group-full">{group.name}</span><span className="directory-group-short" aria-hidden="true">回抽与覆盖</span></> : group.name}
        </FolioLink></h3>
      </div>}
      renderItem={entry =>
      <ParameterRow href={entryHref(entry)} data-reading-focus={entry.id}
        onClick={event => onOpenEntry(event, entry, {
          items: ordered, scopeLabel: group.name, returnLabel: '返回首页目录',
        })}>{entry.name}</ParameterRow>}/>
  </section>;
}

const descriptions = {
  materials: '温度、流量、冷却与回抽',
  process: '质量、强度、速度与支撑',
};

export const directoryChapters = domains.map(domain => ({
  id: domain.id,
  href: '#home-' + domain.id,
  title: domain.name,
  description: descriptions[domain.id],
}));

function DirectoryColumn({ domain, expanded, onExpand, onOpenEntry, showQuickLinks, onCloseQuickLinks }) {
  const title = 'directory-title-' + domain.id;
  return <section id={'home-' + domain.id} className="directory-column" data-domain={domain.id} aria-labelledby={title} tabIndex={-1}>
    <div className="directory-cover">
      <a className="directory-title" href={'#' + domain.id} aria-labelledby={title} aria-describedby={title + '-description'}>
        <div className="directory-cover-copy">
          <h2 id={title}>{domain.name}</h2>
          <span className="directory-cover-description" id={title + '-description'}>
            <span>{totalsByDomain[domain.id]} 项参数</span>
            <span className="directory-cover-summary">{descriptions[domain.id]}</span>
          </span>
        </div>
        <DomainMark domain={domain.id} className="directory-mark"/>
        <Icon name="next"/>
      </a>
    </div>
    {showQuickLinks && <nav className="directory-quick-links" id={'home-links-' + domain.id} aria-label={domain.shortName + '分组直达'}>
      <button type="button" onClick={onCloseQuickLinks}><Icon name="close"/>关闭分组导航</button>
      {groupsFor(domain.id).map(group => <FolioLink key={group.id} href={'#group/' + group.id}>{group.name}</FolioLink>)}
    </nav>}
    {groupsFor(domain.id).map(group => <DirectoryGroup key={group.id} group={group}
      expanded={expanded.includes(group.id)} onExpand={open => onExpand(group.id, open)} onOpenEntry={onOpenEntry}/>)}
  </section>;
}

export function Directory({ children, expanded = [], onExpand, onOpenEntry, jumpDomain }) {
  const [dismissed, setDismissed] = useState(false);
  const activeJump = dismissed ? undefined : jumpDomain;
  return <section className="directory" aria-label="设置目录">
    <nav className="directory-nav" aria-label="跳到首页目录分栏">
      {domains.map(domain => <a href={'#home-' + domain.id} key={domain.id} aria-expanded={activeJump === domain.id}
        aria-controls={activeJump === domain.id ? 'home-links-' + domain.id : undefined}
        onClick={() => setDismissed(false)}>{domain.shortName}分组<Icon name="down"/></a>)}
    </nav>
    <div className="directory-columns">
      {domains.map(domain => <DirectoryColumn key={domain.id} domain={domain}
        expanded={expanded} onExpand={onExpand} onOpenEntry={onOpenEntry}
        showQuickLinks={activeJump === domain.id} onCloseQuickLinks={() => {
          setDismissed(true);
          document.getElementById('home-' + domain.id).focus({ preventScroll: true });
        }}/>)}
    </div>
    {children}
  </section>;
}
