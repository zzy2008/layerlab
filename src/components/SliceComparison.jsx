import { useState } from 'react';
import { sliceComparisons } from '../data/slices.js';

function duration(seconds) {
  return Math.floor(seconds / 60) + ' 分 ' + Math.round(seconds % 60) + ' 秒';
}
function Sample({ samples, initial, side }) {
  const [index,setIndex] = useState(initial);
  const sample = samples[index];
  return <figure>
    <figcaption>{samples.length > 2
      ? <label>{side} <select value={index} onChange={event => setIndex(Number(event.target.value))}>
          {samples.map((option,i) => <option key={option.label} value={i}>{option.label}</option>)}</select></label>
      : sample.label}</figcaption>
    <img loading="lazy" src={sample.image} alt={sample.label + ' 的实际切片走线'}/>
    <dl>{[['层数', sample.layers + ' 层'], ['预计耗材', sample.grams.toFixed(2) + ' g'], ['预计耗时', duration(sample.seconds)]].map(([name,value]) =>
      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
  </figure>;
}
export function SliceComparison({ id }) {
  const pair = sliceComparisons[id];
  if (!pair) return null;
  return <section className="slice-comparison" aria-labelledby="slice-title">
    <h2 id="slice-title">真实切片对照</h2>
    <p className="slice-context">{pair.model} · {pair.profile} · {pair.version}</p>
    <div className="slice-pair">
      <Sample samples={pair.samples} initial={0} side="对照 A"/>
      <Sample samples={pair.samples} initial={pair.samples.length-1} side="对照 B"/>
    </div>
    <p className="slice-caption">{pair.caption}</p>
  </section>;
}
