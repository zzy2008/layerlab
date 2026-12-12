import { DetailHeader } from './DetailHeader.jsx';
import { ReadingNav } from './ReadingNav.jsx';
import { RelatedEntry } from './RelatedEntry.jsx';

export function Reference({ entry, reading }) {
  return <article className="page detail reference">
    <DetailHeader entry={entry} reading={reading}/>
    <div className="reference-copy"><h2>这个设置管什么</h2><p>{entry.meaning}</p>
      <h2>什么时候生效</h2><p>{entry.condition}</p>
      {entry.tradeoff && <><h2>调节时要权衡什么</h2><p>{entry.tradeoff}</p>
        <h2>回到 Studio 试一试</h2><p>{entry.experiment}</p></>}
      <div className="keys">配置键 {entry.keys.map(key => <code key={key}>{key}</code>)}</div>
      <p className="version">核对版本 · Bambu Studio {entry.version}</p>
    </div>
    <RelatedEntry id={entry.related} onNavigate={reading.onNavigate}/>
    <ReadingNav {...reading}/>
  </article>;
}
