import { domains, groups, groupsFor } from '../data/groups.js';
import { entries, entryHref } from '../data/search.js';
import { ChapterIndex, FoldoutIndex, FolioLink, ParameterRow } from '@/components/folio';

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
    <div className="directory-group-heading">
      <h3 id={title}><FolioLink href={'#group/' + group.id}>{group.name}</FolioLink></h3>
      <span>{ordered.length} 项</span>
    </div>
    <FoldoutIndex items={ordered} initialOpen={expanded} onOpenChange={onExpand} renderItem={entry =>
      <ParameterRow href={entryHref(entry)} data-reading-focus={entry.id}
        onClick={event => onOpenEntry(event, entry, {
          items: ordered, scopeLabel: group.name, returnLabel: '返回首页目录',
        })}>{entry.name}</ParameterRow>}/>
  </section>;
}

const descriptions = {
  materials: '温度、挤出、冷却与回抽',
  process: '质量、强度、速度、支撑与热床粘接',
};

export const directoryChapters = domains.map(domain => ({
  id: domain.id,
  href: '#home-' + domain.id,
  title: domain.name,
  description: descriptions[domain.id],
}));

function DirectoryColumn({ domain, expanded, onExpand, onOpenEntry }) {
  const title = 'directory-title-' + domain.id;
  return <section id={'home-' + domain.id} className="directory-column" aria-labelledby={title} tabIndex={-1}>
    <div className="directory-title">
      <h2 id={title}><FolioLink href={'#' + domain.id}>{domain.name}</FolioLink></h2>
      <p>{descriptions[domain.id]} <span>{totalsByDomain[domain.id]} 项</span></p>
    </div>
    {groupsFor(domain.id).map(group => <DirectoryGroup key={group.id} group={group}
      expanded={expanded.includes(group.id)} onExpand={open => onExpand(group.id, open)} onOpenEntry={onOpenEntry}/>)}
  </section>;
}

export function Directory({ children, expanded = [], onExpand, onOpenEntry }) {
  return <section className="directory" aria-label="设置目录">
    <ChapterIndex className="directory-nav" label="跳到首页目录分栏" chapters={directoryChapters}/>
    <div className="directory-columns">
      {domains.map(domain => <DirectoryColumn key={domain.id} domain={domain}
        expanded={expanded} onExpand={onExpand} onOpenEntry={onOpenEntry}/>)}
    </div>
    {children}
  </section>;
}
