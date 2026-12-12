const area = 0.08;
export const volumeLimits = [10, 21];
export const fittedVolume = 14;
export const initialTargetSpeed = 200;

export function volumeExample(limit, target, adaptive = false) {
  const effectiveLimit = adaptive ? Math.min(limit, fittedVolume) : limit;
  const demand = area * target;
  const speedLimit = effectiveLimit / area;
  return { demand, effectiveLimit, speedLimit, speed: Math.min(target, speedLimit) };
}

export function volumeObservation(limit, target, adaptive) {
  const { effectiveLimit, speedLimit, speed } = volumeExample(limit, target, adaptive);
  const result = speed < target
    ? `目标 ${target} mm/s，体积速度上限把走线压到 ${speed} mm/s。`
    : `走线达到目标 ${speed} mm/s，超过 ${speedLimit} mm/s 才会限速。`;
  return adaptive ? `本段采用 ${effectiveLimit} mm³/s 的上限。${result}` : result;
}
