import { domainFor } from '../data/groups.js';
import { entries, entryHref, entryKind, groupFor } from '../data/search.js';

export function Reference({ entry }) {
  const group = groupFor(entry.group);
  const related = entry.related && entries.find(item => item.id === entry.related);
  const relatedLabel = related?.condition ? '关联参数' : '关联演示';
  return <article className="page reference">
    <div className="crumb"><a href="#home">设置总览</a> / <a href={'#'+group.domain}>{domainFor(group.domain).name}</a> / <a href={'#group/'+group.id}>{group.name}</a> / {entryKind(entry)}</div>
    <p className="technical">{entry.english}</p><h1>{entry.name}</h1>
    <p className="path">{entry.path.join(' › ')}</p>
    <div className="reference-copy"><h2>这个设置管什么</h2><p>{entry.meaning}</p>
      <h2>什么时候生效</h2><p>{entry.condition}</p>
      {entry.tradeoff && <><h2>调节时要权衡什么</h2><p>{entry.tradeoff}</p>
        <h2>回到 Studio 试一试</h2><p>{entry.experiment}</p></>}
      <div className="keys">配置键 {entry.keys.map(key => <code key={key}>{key}</code>)}</div>
      <p className="version">核对版本 · Bambu Studio {entry.version}</p>
    </div>
    <div className="chips">{related && <a href={entryHref(related)}>{relatedLabel} · {related.name}</a>}<a href={'#group/'+group.id}>查阅同组参数</a><a href="#index">全部参数</a></div>
  </article>;
}
