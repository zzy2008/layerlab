import { useEffect, useId, useRef, useState } from 'react';
import { createLab } from '../rendering/lab.js';
import { initialTargetSpeed, volumeExample, volumeLimits, volumeObservation } from '../data/volumeExample.js';
import { StepSelector } from '@/components/folio';
import { Icon } from './Icon.jsx';
import { VolumeControls } from './VolumeControls.jsx';
import './viewer.css';

const scarfPhases = [
  '观察外轮廓最上面一层。',
  '起笔，从薄到厚。',
  '绕圈，沿外墙走完一圈。',
  '收尾，回到起笔段补足这一层。',
  '完成，两段走线拼成一层。',
];

function ScarfDetail({ selected, playback, onPlay }) {
  const headingId = useId();
  const outerScarf = selected > 0;
  const { phase, stepped } = playback;
  const action = phase === 0 ? '演示走线' : stepped && phase < 4 ? '下一步' : '重新演示';
  const message = outerScarf ? scarfPhases[phase] : [
    scarfPhases[0],
    '起笔，从接缝点按正常层厚出发。',
    scarfPhases[2],
    '收尾，回到原来的起点。',
    '完成，首尾在同一点交接。',
  ][phase];
  return <>
    <ul className="scarf-boundaries" aria-label="接缝位置" aria-live="polite">
      <li><span className="scarf-marker" aria-hidden="true">1</span><span>外轮廓</span><strong>{outerScarf ? '斜拼' : '普通接缝'}</strong></li>
      <li><span className="scarf-marker" aria-hidden="true">2</span><span>内孔</span><strong>{selected === 2 ? '斜拼' : '普通接缝'}</strong></li>
    </ul>
    <figure className="scarf-detail" aria-labelledby={headingId}>
      <figcaption>
        <strong id={headingId}>外轮廓 · 单层展开</strong>
        <span><span>沿走线方向</span> <span aria-hidden="true">→</span></span>
      </figcaption>
      <div className="scarf-playback">
        <button type="button" onClick={onPlay}>{action}</button>
        <p role="status">{message}</p>
      </div>
      {outerScarf ? <>
        <div className="scarf-pass" data-active={phase === 1}>
          <p><strong>① 起笔</strong> 从薄到厚，再沿外墙走一圈</p>
          <div className="scarf-section scarf-section--start" aria-hidden="true"><span className="scarf-start"/></div>
        </div>
        <div className="scarf-pass" data-active={phase === 3}>
          <p><strong>② 收尾</strong> 回到同一段，从厚到薄补足</p>
          <div className="scarf-section scarf-section--complete" aria-hidden="true">
            <span className="scarf-end">收尾</span>
            <span className="scarf-start">起笔</span>
          </div>
        </div>
      </> : <div className="scarf-pass">
        <p>绕外墙一圈后，收尾与起笔在同一点交接。</p>
        <div className="scarf-section scarf-section--plain" aria-hidden="true">
          <span className="scarf-end">收尾</span>
          <span className="scarf-start">起笔</span>
        </div>
      </div>}
      <p className="scarf-caption">展开图用两色区分同一材料的两段走线，接缝和斜坡比例已放大。</p>
    </figure>
  </>;
}

export function Viewer({ lesson }) {
  const isVolume = lesson.id === 'volume';
  const initial = lesson.id === 'support' || isVolume ? 0 : 1;
  const isScarf = lesson.id === 'filamentScarfType';
  const [selected, select] = useState(initial);
  const [target, setTarget] = useState(initialTargetSpeed);
  const [adaptive, setAdaptive] = useState(false);
  const [playback, setPlayback] = useState({ phase: 0, stepped: false });
  const canvas = useRef(null);
  const renderer = useRef(null);
  const walkingFrame = useRef(0);
  useEffect(() => {
    const lab = createLab(canvas.current, lesson.id, initial);
    renderer.current = lab;
    return () => {
      cancelAnimationFrame(walkingFrame.current);
      lab.destroy(); renderer.current = null;
    };
  }, [lesson.id, initial]);
  useEffect(() => {
    if (isVolume) renderer.current?.setVolumeSpeed(volumeExample(volumeLimits[selected], target, adaptive).speed);
  }, [isVolume, selected, target, adaptive]);
  function choose(index) {
    if (index === selected) return;
    if (isScarf) {
      cancelAnimationFrame(walkingFrame.current);
      renderer.current?.setScarfProgress(null);
      setPlayback({ phase: 0, stepped: false });
    }
    select(index);
    if (!isVolume) renderer.current?.setIndex(index);
  }
  function playScarf() {
    cancelAnimationFrame(walkingFrame.current);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      const phase = !playback.stepped || playback.phase >= 4 ? 1 : playback.phase + 1;
      renderer.current?.setScarfProgress([0, 1, 1.8, 2.55, 3][phase]);
      setPlayback({ phase, stepped: true });
      return;
    }
    const started = performance.now();
    let phase = 1;
    setPlayback({ phase, stepped: false });
    renderer.current?.setScarfProgress(0);
    function walk(now) {
      const progress = Math.min(3, Math.max(0, (now - started) / 1450));
      if (reducedMotion.matches) {
        setPlayback({ phase, stepped: true });
        return;
      }
      renderer.current?.setScarfProgress(progress);
      const next = Math.floor(progress) + 1;
      if (next !== phase) {
        phase = next;
        setPlayback({ phase, stepped: false });
      }
      if (progress < 3) walkingFrame.current = requestAnimationFrame(walk);
    }
    walkingFrame.current = requestAnimationFrame(walk);
  }
  const choice = lesson.choices[selected];
  return <section className="viewer" aria-label={lesson.name + '示意与对比'}>
    <div className="stage-bar"><strong><Icon name="cube"/>3D 演示</strong><span>拖动旋转</span></div>
    <div className={isScarf ? 'stage scarf-stage' : 'stage'}>
      <canvas ref={canvas} tabIndex="0" aria-label={lesson.name+' '+choice.label+'。拖动或按方向键旋转，聚焦后可用滚轮或加减键缩放。'}/>
      <div className="model-tools"><button type="button" aria-label="缩小模型" title="缩小" onClick={() => renderer.current?.changeZoom(1/1.2)}>−</button><button type="button" aria-label="放大模型" title="放大" onClick={() => renderer.current?.changeZoom(1.2)}>+</button><button className="reset" type="button" aria-label="重置视角" title="重置视角" onClick={() => renderer.current?.reset()}><Icon name="rotate"/></button></div>
    </div>
    <div className="controls"><span className="control-label">{isScarf ? '斜拼范围' : isVolume ? '3D 演示上限' : '对比典型值'}</span>
      <StepSelector choices={lesson.choices} selectedIndex={selected} onSelect={choose} label={isScarf ? '斜拼范围' : isVolume ? '3D 演示上限' : '典型值'}/>
    </div>
    {isVolume && <p className="observation" aria-live="polite">{volumeObservation(volumeLimits[selected], target, adaptive)}</p>}
    {isVolume && <VolumeControls selected={selected} target={target} adaptive={adaptive} onTarget={setTarget} onAdaptive={setAdaptive}/>}
    {isScarf && <ScarfDetail selected={selected} playback={playback} onPlay={playScarf}/>}
    {!isVolume && <p className="observation" aria-live="polite">{choice.note}</p>}
    {lesson.id === 'gap' && <p className="model-note">金色为支撑。顶部间隙已放大，便于比较。</p>}
    {lesson.id === 'fan' && <p className="model-note">模拟短层触发风速上限时的相对变化，气流线长度仅作示意。</p>}
  </section>;
}
