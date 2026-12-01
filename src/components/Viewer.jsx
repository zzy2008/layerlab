import { useEffect, useRef, useState } from 'react';
import { createLab } from '../rendering/lab.js';
import { Icon } from './Icon.jsx';

export function Viewer({ lesson, compact = false }) {
  const initial = lesson.id === 'support' ? 0 : 1;
  const [selected, select] = useState(initial);
  const canvas = useRef(null);
  const renderer = useRef(null);
  useEffect(() => {
    const lab = createLab(canvas.current, lesson.id, initial);
    renderer.current = lab;
    return () => { lab.destroy(); renderer.current = null; };
  }, [lesson.id, initial]);
  function choose(index) {
    if (index === selected) return;
    select(index);
    renderer.current?.setIndex(index);
  }
  const choice = lesson.choices[selected];
  return <section className={'viewer' + (compact ? ' compact' : '')} aria-label={lesson.name + '示意与对比'}>
    <div className="stage">
      <span className="stage-label"><Icon name="cube"/>拖动旋转</span>
      <span className="stage-code">{lesson.english}</span>
      <canvas ref={canvas} tabIndex="0" aria-label={lesson.name+' '+choice.label+'。拖动或按方向键旋转，加减键缩放。'}/>
      <div className="model-tools"><button type="button" aria-label="缩小模型" title="缩小" onClick={() => renderer.current?.changeZoom(1/1.2)}>−</button><button type="button" aria-label="放大模型" title="放大" onClick={() => renderer.current?.changeZoom(1.2)}>+</button><button className="reset" type="button" aria-label="重置视角" title="重置视角" onClick={() => renderer.current?.reset()}><Icon name="rotate"/></button></div>
    </div>
    <div className="controls"><span className="control-label">{compact ? '层高' : '对比典型值'}</span>
      <div className="choices" aria-label="典型值">{lesson.choices.map((option, index) =>
        <button type="button" key={option.label} aria-pressed={selected===index} onClick={() => choose(index)}>{option.label}</button>)}</div>
    </div>
    {!compact && <p className="observation" aria-live="polite">{choice.note}</p>}
    {lesson.id === 'volume' && <p className="model-note">示意固定线条截面积为 0.08 mm²，假设只受体积流量限制。金色轨迹表示相同时间内的走线距离。</p>}
    {lesson.id === 'gap' && <p className="model-note">金色为支撑。顶部间隙已放大，便于比较。</p>}
    {lesson.id === 'fan' && <p className="model-note">模拟短层触发风速上限时的相对变化，气流线长度仅作示意。</p>}
  </section>;
}
