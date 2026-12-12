import { StepSelector } from '@/components/folio';
import { fittedVolume, volumeExample, volumeLimits } from '../data/volumeExample.js';
import './volume-controls.css';

const speeds = [100, 200, 280];
const speedChoices = speeds.map(speed => ({ label: `${speed} mm/s` }));

export function VolumeControls({ selected, target, adaptive, onTarget, onAdaptive }) {
  const { demand } = volumeExample(volumeLimits[selected], target, adaptive);
  return <div className="volume-controls">
    <div className="controls">
      <span className="control-label">目标走线速度</span>
      <StepSelector choices={speedChoices} selectedIndex={speeds.indexOf(target)}
        onSelect={index => onTarget(speeds[index])} label="目标走线速度"/>
    </div>
    <label className="volume-toggle">
      <input type="checkbox" checked={adaptive} onChange={event => onAdaptive(event.target.checked)}/>
      自适应体积速度（示例拟合值 {fittedVolume} mm³/s）
    </label>
    <div className="volume-results" aria-live="polite">
      <p>目标流量 <strong>0.08 mm² × {target} mm/s = {Number(demand.toFixed(1))} mm³/s</strong></p>
      <table aria-label="两档体积速度对比">
        <thead><tr><th scope="col">手动上限</th><th scope="col">限速阈值</th><th scope="col">示意走线速度</th></tr></thead>
        <tbody>{volumeLimits.map((limit, index) => {
          const { effectiveLimit, speedLimit, speed } = volumeExample(limit, target, adaptive);
          return <tr key={limit} data-active={index === selected}>
            <th scope="row">{limit} mm³/s</th>
            <td>{speedLimit} mm/s<small title="本段采用的流量上限">{effectiveLimit} mm³/s</small></td>
            <td><strong>{speed} mm/s</strong><small>{speed < target ? '已限速' : '达到目标速度'}</small></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p className="model-note">演示固定截面积为 0.08 mm²、流量比例为 1.00。金色轨迹表示相同时间内的走线距离。表中数值为算例。</p>
    <p className="model-note">启用自适应后，Studio 按本段线宽和层高计算拟合值，与手动上限取较小值。缺少有效拟合系数时，仍使用手动上限。<a href="https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/libslic3r/GCode.cpp#L7128-L7168" target="_blank" rel="noreferrer">查看版本规则</a></p>
  </div>;
}
