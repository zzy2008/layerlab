import { domains, groups, groupsFor } from '../data/groups.js';
import { entries, entryHref } from '../data/search.js';
import { Button, GroupDisclosure, ParameterLink, SpecimenPanel } from '@/components/print-kit';
import { SpecimenFigure } from './print-kit/SpecimenFigure.jsx';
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

function DirectoryGroup({ group }) {
  const groupEntries = entriesByGroup.get(group.id);
  const featured = (featuredIds[group.id] ?? []).map(id => groupEntries.find(entry => entry.id === id)).filter(Boolean);
  const ordered = [...featured, ...groupEntries.filter(entry => !featured.includes(entry))];
  const title = 'home-group-' + group.id;
  return <section className="directory-group" aria-labelledby={title}>
    <div className="directory-group-heading">
      <h3 id={title}><a href={'#group/' + group.id}>{group.name}<Icon name="next"/></a></h3>
      <span>{groupEntries.length} 项</span>
    </div>
    <GroupDisclosure items={ordered} renderItem={entry =>
      <ParameterLink href={entryHref(entry)}>{entry.name}</ParameterLink>}/>
  </section>;
}

function DirectoryColumn({ domain }) {
  const tone = domain.id === 'materials' ? 'material' : 'process';
  const description = domain.id === 'materials' ? '温度、挤出、冷却与回抽' : '质量、强度、速度与支撑';
  return <SpecimenPanel id={'home-' + domain.id} className="directory-column" tone={tone}
    title={<a href={'#' + domain.id}>{domain.name}</a>}
    description={description} count={totalsByDomain[domain.id]}
    figure={<SpecimenFigure kind={tone}/>}>
    {groupsFor(domain.id).map(group => <DirectoryGroup key={group.id} group={group}/>)}
  </SpecimenPanel>;
}

export function Directory({ children }) {
  return <section className="directory" aria-label="设置目录">
    <nav className="directory-nav" aria-label="跳到首页目录分栏">
      {domains.map(domain => <Button key={domain.id} asChild variant="outline">
        <a className={'directory-' + domain.id} href={'#home-' + domain.id} aria-label={domain.name}
          aria-describedby={'home-count-' + domain.id}>
          <span><Icon name={domain.icon}/>{domain.name}</span>
          <small id={'home-count-' + domain.id}>{totalsByDomain[domain.id]} 项</small>
        </a>
      </Button>)}
      <Button asChild variant="outline"><a className="directory-index" href="#index"><span>全部参数</span><small>{entries.length} 项</small></a></Button>
    </nav>
    <div className="directory-columns">
      {domains.map(domain => <DirectoryColumn key={domain.id} domain={domain}/>)}
      {children}
    </div>
  </section>;
}
