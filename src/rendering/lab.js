const TAU = Math.PI * 2;
const startYaw = .66, startPitch = .45;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mint = [41, 176, 147], graphite = [65, 82, 80], brass = [211, 149, 65];
const shade = (base, k, lift = 0) => 'rgb(' + base.map(n => Math.round(clamp(n * k + lift, 0, 255))).join(',') + ')';
function rounded(w, d, r, cx = 0, cz = 0) {
  r = clamp(r, .001, Math.min(w, d) / 2);
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const x = cx + (i === 0 || i === 3 ? 1 : -1) * (w / 2 - r);
    const z = cz + (i < 2 ? 1 : -1) * (d / 2 - r);
    for (let j = 0; j <= 8; j++) {
      const a = (i + j / 8) * Math.PI / 2;
      pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]);
    }
  }
  return pts;
}
const circle = (r, cx = 0, cz = 0, count = 84) => Array.from({ length: count }, (_, i) =>
  [cx + Math.cos(i * TAU / count) * r, cz + Math.sin(i * TAU / count) * r]);
const pill = (w, d, r, x = 0, z = 0) => ({ type: 'rect', w, d, r, x, z, points: rounded(w, d, r, x, z) });
const disk = (r, x = 0, z = 0) => ({ type: 'disk', r, x, z, points: circle(r, x, z) });
function inset(shape, amount) {
  if (shape.type === 'disk') return circle(Math.max(.005, shape.r - amount), shape.x, shape.z);
  return rounded(Math.max(.01, shape.w - amount * 2), Math.max(.01, shape.d - amount * 2),
    Math.max(.005, shape.r - amount), shape.x, shape.z);
}
function createRenderer(ctx, scale, yaw, pitch, originX, originY) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const project = (x, y, z) => [originX + (x * cy - z * sy) * scale,
    originY + ((x * sy + z * cy) * sp - y * cp) * scale];
  function path(points, close = false) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    if (close) ctx.closePath();
  }
  function stroke(points, color, weight = 1, close = false) {
    path(points, close);
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke();
  }
  const flat = (points, y) => points.map(([x, z]) => project(x, y, z));
  function loop(points, y, color, weight = 1) { stroke(flat(points, y), color, weight, true); }
  function fill(points, color) {
    path(points, true);
    ctx.fillStyle = color; ctx.fill();
  }
  function level(pts, y, fillColor) { fill(flat(pts, y), fillColor); }
  // Only draw the silhouette-facing surface. Every visible row follows the actual outline.
  function solid(shape, bottom, top, base = mint, step = 0, topTexture = false) {
    const pts = shape.points, segments = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < .000001) continue;
      const nx = dz / len, nz = -dx / len;
      if (nx * sy + nz * cy < -.001) continue;
      const lighting = .79 + .29 * (-.84 * nx + .54 * nz);
      const quad = [project(a[0], bottom, a[1]), project(b[0], bottom, b[1]),
        project(b[0], top, b[1]), project(a[0], top, a[1])];
      const hi = project(a[0], top, a[1]), lo = project(a[0], bottom, a[1]);
      const g = ctx.createLinearGradient(...hi, ...lo);
      g.addColorStop(0, shade(base, lighting, 7));
      g.addColorStop(.18, shade(base, lighting, 3));
      g.addColorStop(.83, shade(base, lighting * .98));
      g.addColorStop(1, shade(base, lighting * .82));
      fill(quad, g);
      ctx.strokeStyle = shade(base, lighting * .97, 2); ctx.lineWidth = .45; ctx.stroke();
      segments.push([a, b]);
    }
    if (step) {
      const visibleLine = (y, ink, width) => {
        ctx.beginPath();
        for (const [a, b] of segments) {
          ctx.moveTo(...project(a[0], y, a[1])); ctx.lineTo(...project(b[0], y, b[1]));
        }
        ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.stroke();
      };
      for (let y = bottom + step; y < top - step * .17; y += step) {
        visibleLine(y, 'rgba(5,55,46,.56)', Math.max(.48, Math.min(1.15, step * scale * .36)));
        visibleLine(y + step * .17, 'rgba(189,255,226,.33)', Math.max(.36, Math.min(.76, step * scale * .18)));
      }
    }
    const g = ctx.createLinearGradient(...project(shape.x - 1, top, shape.z - .75), ...project(shape.x + 1, top, shape.z + .8));
    g.addColorStop(0, shade(base, 1.14, 23)); g.addColorStop(.6, shade(base, 1.08, 17)); g.addColorStop(1, shade(base, 1.04, 11));
    level(pts, top, g);
    loop(pts, top, shade(base, 1.16, 28), .9);
    if (topTexture) {
      ctx.save(); path(flat(inset(shape, .04), top), true); ctx.clip();
      const extent = 3.5, interval = Math.max(.038, 2.1 / scale);
      ctx.beginPath();
      for (let i = -6; i <= 6; i += interval) {
        ctx.moveTo(...project(i - extent, top, -extent));
        ctx.lineTo(...project(i + extent, top, extent));
      }
      ctx.strokeStyle = 'rgba(13,105,87,.19)'; ctx.lineWidth = .55; ctx.stroke(); ctx.restore();
      loop(inset(shape, .029), top, 'rgba(20,108,90,.50)', .72);
      loop(inset(shape, .056), top, 'rgba(222,255,236,.44)', .55);
    }
  }
  function shadow(w, d) {
    const center = project(.08, -.027, .14);
    ctx.save();
    const px = project(w, -.027, 0), pz = project(0, -.027, d);
    const o = project(0, -.027, 0);
    ctx.transform(px[0] - o[0], px[1] - o[1], pz[0] - o[0], pz[1] - o[1], ...center);
    const g = ctx.createRadialGradient(0, 0, .12, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,9,7,.51)'); g.addColorStop(.56, 'rgba(0,9,7,.22)'); g.addColorStop(1, 'rgba(0,9,7,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
  }
  return { ctx, project, flat, solid, loop, level, path, fill, stroke, shadow, scale, sy, cy };
}

// A section through the same hemisphere is sampled at each layer's midpoint.
// Layer thickness is magnified for a readable comparison on a small screen.
function layerSample(r, choice) {
  const layerCount = [35, 21, 15][choice];
  const radius = 1.12, foot = .15, step = radius / layerCount;
  r.shadow(1.95, 1.67);
  r.solid(pill(2.68, 2.55, .23), 0, foot, mint, step, true);
  // Each horizontal section projects to an ellipse. A single curved side
  // per layer keeps rotation inexpensive, including on high-density displays.
  const { ctx, scale, project } = r;
  const [cx, originY] = project(0, 0, 0);
  const verticalScale = project(r.sy, 0, r.cy)[1] - originY;
  const outerWidth = radius * scale;
  const gradient = (stops) => {
    const band = ctx.createLinearGradient(cx - outerWidth, 0, cx + outerWidth, 0);
    for (const [position, color] of stops) band.addColorStop(position, color);
    return band;
  };
  const side = gradient([[0, '#48bd9f'], [.28, '#56c7a8'], [.64, '#249d86'], [1, '#136951']]);
  const cap = gradient([[0, '#8de7bf'], [.36, '#72dcb6'], [.72, '#52c6a4'], [1, '#41ad94']]);
  for (let i = 0; i < layerCount; i++) {
    const midpoint = (i + .5) * step;
    const ringRadius = Math.sqrt(radius * radius - midpoint * midpoint);
    const rx = ringRadius * scale, ry = ringRadius * verticalScale;
    const yBottom = project(0, foot + i * step, 0)[1];
    const yTop = project(0, foot + (i + 1) * step, 0)[1];
    ctx.beginPath();
    ctx.ellipse(cx, yBottom, rx, ry, 0, 0, Math.PI);
    ctx.ellipse(cx, yTop, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath(); ctx.fillStyle = side; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, yTop, rx, ry, 0, 0, TAU);
    ctx.fillStyle = cap; ctx.fill();
    ctx.lineWidth = .65; ctx.strokeStyle = 'rgba(185,249,216,.6)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, yBottom, rx, ry, 0, 0, Math.PI);
    ctx.strokeStyle = 'rgba(9,75,57,.48)'; ctx.stroke();
  }
}
function seam(r, choice) {
  const shape = disk(.92);
  r.shadow(1.53, 1.46);
  r.solid(shape, 0, 1.32, mint, .055, true);
  for (let i = 1; i <= 23; i++) {
    const a = choice === 0 ? .95 : choice === 1 ? -Math.PI * .5 : ((i * 1.324717957) % 1) * TAU;
    const x = Math.cos(a), z = Math.sin(a), visible = x * r.sy + z * r.cy >= 0;
    const [px, py] = r.project(x * .924, i * .055, z * .924);
    r.ctx.beginPath(); r.ctx.arc(px, py, Math.max(1.4, r.scale * .022), 0, TAU);
    r.ctx.fillStyle = visible ? '#ffc675' : 'rgba(255,211,145,.30)'; r.ctx.fill();
  }
}

const scarfOuter = { radius: 1.51, seamAngle: 1.42 };
const scarfHole = { radius: .88, seamAngle: -1.83 };
const scarfArc = .46;

function scarfRing(r, choice, walk) {
  const { ctx, project, sy, cy } = r;
  const layers = 7, step = .085, top = layers * step;
  r.shadow(1.96, 1.86);

  function wall({ radius, seamAngle }, hole, scarf) {
    const viewAngle = Math.atan2(cy, sy) + (hole ? Math.PI : 0);
    const point = (angle, y) => project(radius * Math.cos(angle), y, radius * Math.sin(angle));
    const visibleArc = y => Array.from({ length: 65 }, (_, i) =>
      point(viewAngle - Math.PI / 2 + Math.PI * i / 64, y));
    const side = ctx.createLinearGradient(...point(viewAngle + Math.PI / 2, 0), ...point(viewAngle - Math.PI / 2, 0));
    side.addColorStop(0, hole ? '#153e35' : '#3b977c');
    side.addColorStop(.5, hole ? '#24634f' : '#288367');
    side.addColorStop(1, hole ? '#317e65' : '#16513f');
    r.fill([...visibleArc(top), ...visibleArc(0).reverse()], side);
    for (let layer = 1; layer <= layers; layer++) {
      const y = layer * step;
      r.stroke(visibleArc(y), 'rgba(9, 47, 38, .65)', 1);
    }

    // Contact lines are enlarged to read at the scale of the whole ring.
    for (let layer = 0; layer < layers; layer++) {
      const count = scarf ? 18 : 1;
      ctx.beginPath();
      let previousVisible = false;
      for (let i = 0; i <= count; i++) {
        const progress = i / count;
        const angle = seamAngle + (scarf ? (progress - .5) * scarfArc * (hole ? -1 : 1) : 0);
        const seamVisible = Math.cos(angle - viewAngle) >= 0;
        const xy = point(angle, (layer + progress) * step);
        if (seamVisible) {
          if (previousVisible) ctx.lineTo(...xy);
          else ctx.moveTo(...xy);
        }
        previousVisible = seamVisible;
      }
      ctx.lineWidth = scarf ? 1.8 : 2.5;
      ctx.strokeStyle = scarf ? '#f6c985' : '#f4e8d3';
      ctx.stroke();
    }
  }

  wall(scarfHole, true, choice === 2);
  wall(scarfOuter, false, choice > 0);
  const outer = r.flat(circle(scarfOuter.radius), top);
  const inner = r.flat(circle(scarfHole.radius), top);
  ctx.beginPath();
  for (const edge of [outer, inner]) {
    ctx.moveTo(...edge[0]);
    for (const xy of edge.slice(1)) ctx.lineTo(...xy);
    ctx.closePath();
  }
  ctx.fillStyle = '#66c6a5';
  ctx.fill('evenodd');
  r.stroke(outer, '#91dec0', 1, true);
  r.stroke(inner, '#a1e8ca', 1, true);
  for (const inset of [1.04, 1.21, 1.36]) r.loop(circle(inset), top, '#54aa90', .75);

  if (walk !== null) {
    const ramp = choice > 0 ? scarfArc : 0;
    const start = scarfOuter.seamAngle - ramp / 2;
    const checkpoints = choice > 0 ? [0, ramp, TAU, TAU + ramp] : [0, .22, TAU - .22, TAU];
    const segment = Math.min(Math.floor(walk), 2);
    const travel = checkpoints[segment] + (checkpoints[segment + 1] - checkpoints[segment]) * (walk - segment);
    // Keep the nozzle on the uppermost layer and offset its highlighted path from the rim markers.
    const nozzle = (distance, height = top) =>
      project(1.43 * Math.cos(start + distance), height, 1.43 * Math.sin(start + distance));
    function trace(from, to, color) {
      if (to <= from) return;
      const count = Math.max(1, Math.ceil((to - from) * 24));
      r.stroke(Array.from({ length: count + 1 }, (_, i) => nozzle(from + (to - from) * i / count)), color, 3);
    }
    trace(0, Math.min(travel, checkpoints[2]), '#c1ffe5');
    trace(checkpoints[2], travel, '#f6c985');
    if (walk < 3) {
      const point = nozzle(travel);
      const [x, y] = point;
      r.fill([[x, y], [x - 5, y - 8], [x - 5, y - 18], [x + 5, y - 18], [x + 5, y - 8]], '#28211c');
      ctx.strokeStyle = '#f6e6cd'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, TAU);
      ctx.fillStyle = walk >= 2 ? '#f6c985' : '#c1ffe5';
      ctx.fill();
    }
  }

  // Numbered rim markers stay attached when the ring is rotated.
  const markers = [scarfOuter, scarfHole].map(({ radius, seamAngle }, i) => ({
    label: String(i + 1),
    xy: project(radius * Math.cos(seamAngle), top, radius * Math.sin(seamAngle)),
  }));
  const overlap = Math.hypot(markers[0].xy[0] - markers[1].xy[0], markers[0].xy[1] - markers[1].xy[1]) < 24;
  for (const [i, { label, xy }] of markers.entries()) {
    const [x, y] = xy;
    const labelY = y + (overlap ? (i ? -23 : 14) : -6);
    r.stroke([[x, y], [x, labelY]], '#fbebcc', 1.15);
    ctx.beginPath();
    ctx.arc(x, labelY, 10, 0, TAU);
    ctx.fillStyle = '#28211c';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#fbebcc';
    ctx.stroke();
    ctx.fillStyle = '#fbebcc';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, labelY);
  }
}

const fillShape = pill(2.39, 1.8, .18);
function lattice(r, shape, height, spacing, pattern, color = '#4ac5a9', weight = 2) {
  const { ctx, project } = r;
  ctx.save(); r.path(r.flat(inset(shape, .05), height), true); ctx.clip();
  ctx.beginPath();
  function line(x, z, xx, zz) {
    ctx.moveTo(...project(x, height, z)); ctx.lineTo(...project(xx, height, zz));
  }
  if (pattern === 2) {
    const hex = spacing * .7, dz = Math.sqrt(3) * hex;
    for (let col = -7; col <= 7; col++) for (let row = -8; row <= 8; row++) {
      const x = col * 1.5 * hex, z = (row + (Math.abs(col) % 2) * .5) * dz;
      for (let j = 0; j < 3; j++) {
        const a = j * TAU / 6, b = (j + 1) * TAU / 6;
        line(x + hex * Math.cos(a), z + hex * Math.sin(a), x + hex * Math.cos(b), z + hex * Math.sin(b));
      }
    }
  } else {
    for (let k = -4; k < 4; k += spacing) {
      line(k - 2, -2, k + 2, 2);
      if (pattern === 0) line(k - 2, 2, k + 2, -2);
    }
  }
  ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke(); ctx.restore();
}
function shell(r, choice, mode) {
  const h = .50;
  r.shadow(1.85, 1.43);
  r.solid(fillShape, 0, h, mint, .055);
  const inner = inset(fillShape, .065);
  r.level(inner, h + .002, '#1b544b');
  if (mode === 'walls') {
    lattice(r, pill(fillShape.w - .14 - (choice + 2) * .178, fillShape.d - .14 - (choice + 2) * .178, .13), h + .003, .48, 0, '#55ad96', Math.max(1.6, r.scale * .032));
    for (let i = 0; i < choice + 2; i++)
      r.loop(inset(fillShape, .062 + i * .089), h + .005, i % 2 ? '#a4f1cb' : '#58cfad', Math.max(2.8, r.scale * .050));
  } else {
    const spacing = mode === 'density' ? [.82, .46, .28][choice] : .42;
    lattice(r, fillShape, h + .004, spacing, mode === 'density' ? 0 : choice, '#70dcb9', Math.max(1.7, r.scale * .036));
    r.loop(inner, h + .01, '#78dab7', 1.8);
  }
}
function roofs(r, choice) {
  shell(r, 1, 'density');
  for (let i = 0; i < [2, 4, 6][choice]; i++) {
    const y = .61 + i * .115;
    r.solid(fillShape, y, y + .042, mint, 0, true);
  }
}
function speed(r, key, linearSpeed, distance) {
  const first = key === 'firstSpeed', h = first ? .055 : .46;
  const shape = pill(2.12, 1.48, .25);
  r.shadow(1.92, 1.48);
  if (first) r.solid(pill(2.76, 2.13, .14), -.075, -.005, graphite);
  r.solid(shape, 0, h, mint, .050, true);
  const contour = inset(shape, .035), rate = linearSpeed / 190;
  r.loop(contour, h + .015, 'rgba(233,255,221,.68)', 1.4);
  const lengths = contour.map(([x, z], i) => Math.hypot(x - contour[(i + 1) % contour.length][0], z - contour[(i + 1) % contour.length][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  function position(distance) {
    let length = (distance % total + total) % total, k = 0;
    while (k < lengths.length - 1 && length > lengths[k]) length -= lengths[k++];
    const a = contour[k], b = contour[(k + 1) % contour.length], f = length / lengths[k];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  const positionOnLoop = distance + total * .13, trail = [];
  // Even a stationary, reduced-motion frame shows the distance covered in a fixed time.
  for (let i = 0; i <= 32; i++) {
    const [x, z] = position(positionOnLoop - rate * 2 * (1 - i / 32));
    trail.push(r.project(x, h + .021, z));
  }
  r.stroke(trail, '#ffcf85', Math.max(2, r.scale * .038));
  const [x, z] = position(positionOnLoop);
  nozzle(r, x, z, h + .028, brass, .48);
}
function nozzle(r, x, z, y, hot, size = 1) {
  const ring = (radius, height, count = 60) => r.flat(circle(radius * size, x, z, count), y + height * size);
  function cone(lowerRadius, upperRadius, low, high, tint, count = 60) {
    const lower = ring(lowerRadius, low, count), upper = ring(upperRadius, high, count);
    for (let i = 0; i < count; i++) {
      const a = (i + .5) * TAU / count, j = (i + 1) % count;
      if (Math.cos(a) * r.sy + Math.sin(a) * r.cy < -.001) continue;
      const light = .86 - .28 * Math.cos(a) + .16 * Math.sin(a);
      const face = [lower[i], lower[j], upper[j], upper[i]];
      r.fill(face, shade(tint, light)); r.ctx.lineWidth = .45; r.ctx.strokeStyle = shade(tint, light); r.ctx.stroke();
    }
    r.fill(upper, shade(tint, 1.08, 13));
  }
  cone(.068, .32, 0, .34, hot);
  cone(.35, .35, .34, .54, hot, 6);
  for (let i = 0; i < 5; i++) cone(.23, .27, .54 + i * .057, .595 + i * .057, graphite);
  r.solid(pill(.84 * size, .69 * size, .05 * size, x, z), y + .81 * size, y + 1.16 * size, graphite);
}
function temperature(r, choice, key) {
  const warm = [[242, 181, 93], [244, 137, 68], [242, 91, 49]][choice];
  r.shadow(1.85, 1.44);
  if (key === 'nozzle') {
    nozzle(r, 0, 0, .08, warm, 1.35);
  } else {
    r.solid(pill(2.64, 1.96, .15), -.05, .07, graphite);
    r.solid(pill(2.53, 1.85, .12), .07, .095, warm);
    const plate = pill(2.43, 1.75, .1);
    r.solid(plate, .095, .13, [76, 79, 73]);
    for (let i = 0; i < 6; i++) r.loop(inset(plate, .07 + i * .10), .14, shade(warm, .9, 6), 1.4);
  }
}
function support(r, choice, gap = .018) {
  r.shadow(1.9, 1.4);
  r.solid(pill(.67, 1.39, .13, -.75), 0, .98, mint, .060);
  if (choice) {
    for (let i = 0; i < 6; i++) {
      const x = -.28 + i * .236;
      r.solid(pill(.064, 1.09, .02, x), 0, .98 - gap, [204, 150, 81], .072);
    }
  }
  r.solid(pill(2.3, 1.4, .13), .98, 1.24, mint, .055, true);
}
function coolingFan(r, choice, time) {
  const fraction = [.4, .7, 1][choice];
  r.shadow(1.7, 1.45);
  r.solid(pill(2.2, 2.2, .22), 0, .27, graphite);
  r.level(circle(.91), .275, '#123b35');
  const phase = time * 2.8 * fraction;
  for (let i = 0; i < 7; i++) {
    const angle = phase + i * TAU / 7;
    const points = [[.2, 0], [.48, .11], [.83, .33], [.86, .50], [.65, .65], [.34, .37], [.2, .25]];
    r.level(points.map(([radius, offset]) => [
      radius * Math.cos(angle + offset), radius * Math.sin(angle + offset)
    ]), .30, '#69dbb2');
  }
  r.solid(disk(.22), .3, .39, graphite);
  // Line length indicates relative airflow, also visible with reduced motion.
  for (let i = 0; i < 4; i++) {
    const x = -.54 + .36 * i;
    const points = Array.from({ length: 15 }, (_, j) => {
      const t = j / 14;
      return r.project(x + .045 * Math.sin(6 * t + time), .43 + t * fraction * .9, -.38);
    });
    r.stroke(points, '#b6edda', 1.8);
  }
}
function brim(r, choice) {
  r.shadow(1.98, 1.45);
  const n = [0, 7, 14][choice];
  for (let i = n; i > 0; i--) r.loop(rounded(1.43 + i * .061, 1.18 + i * .061, .17 + i * .03), 0, i % 2 ? '#53bb9e' : '#76d9b5', Math.max(1.15, r.scale * .023));
  r.solid(pill(1.43, 1.18, .17), .005, 1.22, mint, .047, true);
}

export function createLab(canvas, key = 'layer', index = 1) {
  const ctx = canvas.getContext('2d');
  const initialTabIndex = canvas.getAttribute('tabindex'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pitch = startPitch, yaw = startYaw, zoom = 1;
  let width = 0, height = 0, dpr = 1, visible = true, dead = false, active = null;
  let time = 0, entered = 0, frame = 0, previous = 0, transition = null;
  let scarfProgress = null;
  let volumeSpeed = 0, volumeDistance = 0;
  const events = new AbortController(), opt = { signal: events.signal };
  const clampIndex = i => clamp(Math.round(Number(i) || 0), 0, key === 'support' ? 1 : 2);
  index = clampIndex(index);
  if (canvas.tabIndex < 0) canvas.tabIndex = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'grab';
  function schedule() {
    if (!frame && !dead && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (dead || !width || !height) return;
    const dt = previous ? Math.min((now - previous) / 1000, .065) : 0;
    previous = now;
    if (!reduced.matches) {
      entered = Math.min(1, entered + dt * 1.35);
      time += dt;
      volumeDistance += dt * volumeSpeed / 190;
    }
    const angle = yaw + (reduced.matches ? 0 : .115 * (1 - entered) ** 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const scale = Math.min(width / 3.79, height / 2.73) * zoom;
    const centerY = { layer: .61, seam: .67, walls: .25, top: .63, density: .25, pattern: .25,
      firstSpeed: .22, outerSpeed: .45, nozzle: .82, bed: .09, support: .62, brim: .58, filamentScarfType: .12 }[key] ?? .61;
    const r = createRenderer(ctx, scale, angle, pitch, width / 2, height / 2 + centerY * Math.cos(pitch) * scale);
    switch (key) {
      case 'seam': seam(r, index); break;
      case 'filamentScarfType': scarfRing(r, index, scarfProgress); break;
      case 'walls': case 'density': case 'pattern': shell(r, index, key); break;
      case 'top': roofs(r, index); break;
      case 'fan': coolingFan(r, index, time); break;
      case 'gap': support(r, 1, [.06, .15, .27][index]); break;
      case 'volume': speed(r, key, volumeSpeed, volumeDistance); break;
      case 'firstSpeed': case 'outerSpeed': {
        const linearSpeed = (key === 'firstSpeed' ? [20, 35, 50] : [60, 120, 180])[index];
        speed(r, key, linearSpeed, time * linearSpeed / 190);
        break;
      }
      case 'nozzle': case 'bed': temperature(r, index, key); break;
      case 'support': support(r, index); break;
      case 'brim': brim(r, index); break;
      default: layerSample(r, index);
    }
    if (transition) {
      const alpha = Math.max(0, 1 - (now - transition.start) / 180);
      if (alpha) {
        ctx.globalAlpha = alpha; ctx.drawImage(transition.canvas, 0, 0, width, height); ctx.globalAlpha = 1;
      } else transition = null;
    }
    if (transition || (!reduced.matches && (entered < 1 || ['firstSpeed', 'outerSpeed', 'volume', 'fan'].includes(key)))) schedule();
  }
  function change(nextIndex) {
    if (dead) return;
    if (!reduced.matches && key !== 'filamentScarfType' && width && height) {
      const snapshot = document.createElement('canvas');
      snapshot.width = canvas.width; snapshot.height = canvas.height;
      snapshot.getContext('2d').drawImage(canvas, 0, 0);
      transition = { canvas: snapshot, start: performance.now() };
    }
    index = clampIndex(nextIndex); schedule();
  }
  function changeZoom(factor) {
    const next = clamp(zoom * factor, .62, 1.58);
    if (next === zoom) return false;
    zoom = next;
    schedule();
    return true;
  }
  function reset() { yaw = startYaw; pitch = startPitch; zoom = 1; schedule(); }
  function resize() {
    width = canvas.clientWidth; height = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(width * dpr)); canvas.height = Math.max(1, Math.round(height * dpr));
    transition = null; schedule();
  }
  canvas.addEventListener('pointerdown', e => {
    if (active || e.button !== 0) return;
    if (e.pointerType === 'mouse') canvas.focus({ preventScroll: true });
    active = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; entered = 1;
  }, opt);
  canvas.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== active.id) return;
    yaw -= (e.clientX - active.x) * .012;
    pitch = clamp(pitch + (e.clientY - active.y) * .009, .09, 1.35);
    active.x = e.clientX; active.y = e.clientY; schedule();
  }, opt);
  function release(e) {
    if (active && active.id === e.pointerId) { active = null; canvas.style.cursor = 'grab'; }
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, release, opt);
  canvas.addEventListener('wheel', e => {
    if (document.activeElement !== canvas || e.ctrlKey || e.metaKey || !e.deltaY) return;
    if (changeZoom(Math.exp(-e.deltaY * .0018))) e.preventDefault();
  }, { ...opt, passive: false });
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Home') reset();
    else if (e.key === '+' || e.key === '=') zoom = clamp(zoom + .1, .62, 1.58);
    else if (e.key === '-') zoom = clamp(zoom - .1, .62, 1.58);
    else if (e.key === 'ArrowLeft') yaw -= .12;
    else if (e.key === 'ArrowRight') yaw += .12;
    else if (e.key === 'ArrowUp') pitch = clamp(pitch + .10, .09, 1.35);
    else if (e.key === 'ArrowDown') pitch = clamp(pitch - .10, .09, 1.35);
    else return;
    e.preventDefault(); entered = 1; schedule();
  }, opt);
  const ro = new ResizeObserver(resize), io = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) { previous = 0; schedule(); }
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  ro.observe(canvas); io.observe(canvas);
  document.addEventListener('visibilitychange', () => { previous = 0; schedule(); }, opt);
  reduced.addEventListener('change', schedule, opt);
  resize();
  return {
    setIndex: change,
    setVolumeSpeed(speed) { volumeSpeed = speed; schedule(); },
    setScarfProgress(progress) { scarfProgress = progress; schedule(); },
    reset, changeZoom,
    destroy() {
      dead = true; cancelAnimationFrame(frame); frame = 0; transition = null;
      ro.disconnect(); io.disconnect(); events.abort();
      if (initialTabIndex === null) canvas.removeAttribute('tabindex');
      else canvas.setAttribute('tabindex', initialTabIndex);
      canvas.style.cursor = ''; canvas.style.touchAction = '';
    }
  };
}
