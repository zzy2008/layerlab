import { groupFor } from '../data/search.js';

export function Reference({ entry }) {
  const group = groupFor(entry.group);
  return <article className="page reference">
    <div className="crumb"><a href="#index">参数索引</a> / <a href={'#group/'+group.id}>{group.name}</a> / 简明释义</div>
    <p className="technical">{entry.english}</p><h1>{entry.name}</h1>
    <p className="path">{entry.path.join(' › ')}</p>
    <div className="reference-copy"><h2>这个设置管什么</h2><p>{entry.meaning}</p>
      <h2>什么时候生效</h2><p>{entry.condition}</p>
      <div className="keys">配置键 {entry.keys.map(key => <code key={key}>{key}</code>)}</div>
      <p className="version">核对版本 · Bambu Studio {entry.version}</p>
    </div>
    <div className="chips"><a href={'#group/'+group.id}>查阅同组参数</a><a href="#index">全部参数</a></div>
  </article>;
}
