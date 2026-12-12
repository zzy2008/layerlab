import './domain-mark.css';

const flangeOpenings = [0, 60, 120, 180, 240, 300];
const openingOutline = 'M-4.6-18.4Q-6.4-18.8-7.5-21.2L-9.2-26Q-9.9-28.4-7.4-29.3Q0-31.2 7.4-29.3Q9.9-28.4 9.2-26L7.5-21.2Q6.4-18.8 4.6-18.4Q0-19.5-4.6-18.4Z';
const looseFilament = 'M47 82c5 0 7 12 15 17 10 6 25 3 38-3 8-4 16-12 24-12 9 0 13 7 8 12-2 2-6 3-9 3';

function Spool() {
  return <>
    <path className="domain-mark__flange-edge" d="M56 12c-13-3-28 10-35 31-7 20-2 38 11 42l7 2c13 4 29-10 35-31 7-21 2-39-11-43z" />
    <path className="domain-mark__flange" d="M63 14c-13-4-29 10-35 30-7 21-2 40 11 43 13 4 29-10 35-31 7-20 2-39-11-42Z" />
    <path className="domain-mark__orange" d="M58 20c-11-3-24 9-29 26-6 17-2 33 9 36l36 11c11 3 24-9 29-26 6-17 2-33-9-36Z" />
    <path className="domain-mark__orange-shadow" d="M26.7 66.7C30 71 35 73 41 75l38 11-5 7-36-11c-6-2-10-7-11.3-15.3Z" />
    <path className="domain-mark__orange-glint" d="M40 29c-4 5-8 11-10 18l38 11 11-17Z" />
    <g className="domain-mark__winding">
      <path d="M63 22C42 18 24 77 43 83M68 23C47 19 29 79 48 85M73 25C52 21 34 80 53 86M78 26C57 22 39 82 58 88M83 28C62 24 44 83 63 89M88 29C67 25 49 85 68 91M93 31C72 27 54 86 73 92" />
    </g>
    <g className="domain-mark__filament">
      <path className="domain-mark__filament-outline" d={looseFilament} />
      <path className="domain-mark__filament-core" d={looseFilament} />
    </g>
    <path className="domain-mark__flange-edge" d="M93 24c-13-4-29 10-35 31-7 20-2 39 11 43l6 2c13 4 30-10 36-31 7-21 2-39-11-43Z" />
    <path className="domain-mark__flange" d="M100 26c-13-4-29 10-36 31-7 20-2 40 11 43s30-10 37-31c6-20 1-39-12-43Z" />
    <path className="domain-mark__rim" d="M98 31c-11-3-24 9-30 27-6 18-2 34 9 37 11 3 24-9 30-27 6-18 2-34-9-37Z" />
    <g className="domain-mark__cutout domain-mark__orange" transform="matrix(.55 .18 -.29 .96 87.5 63)">
      {flangeOpenings.map(angle => <path key={angle} d={openingOutline} transform={`rotate(${angle})`} />)}
    </g>
    <path className="domain-mark__hub" d="M92 52c-4-1-9 3-11 9-2 6 0 12 4 13 4 1 9-3 11-9 2-6 0-12-4-13Z" />
    <path className="domain-mark__bore" d="M90 55c-3-1-6 3-7 7-2 4-1 8 2 9 3 0 6-3 7-7 1-4 0-8-2-9Z" />
    <path className="domain-mark__edge-highlight" d="M70 44c5-9 13-16 20-18M70 92c2 2 4 3 7 4" />
  </>;
}

const layerOutline = 'M22 63 67 38q6-3 12 0l46 23q7 4 0 8L80 94q-6 3-12 0L22 71q-7-4 0-8Z';
const layerEdges = 'm19 67 49 26q6 3 12 0l48-27M74 95v4';

function PrintedLayers() {
  return <>
    {[0, -9, -18].map(offset => <g key={offset} transform={`translate(0 ${offset})`}>
      <path className="domain-mark__layer-wall" d="M19 67h110v5q0 2-4 4L80 100q-6 3-12 0L22 77q-4-2-4-5Z" />
      <path className="domain-mark__layer-face" d={layerOutline} />
      <path className="domain-mark__layer-seam" d={layerEdges} />
    </g>)}
    <g className="domain-mark__top-layer">
      <path className="domain-mark__layer-wall" d="M19 40h110v5q0 2-4 4L80 73q-6 3-12 0L22 50q-4-2-4-5Z" />
      <path className="domain-mark__layer-face" d={layerOutline} transform="translate(0 -27)" />
      <path className="domain-mark__infill-bed" d="m29 39 41-23q3-2 7 0l43 22q4 2 0 4L77 65q-4 2-7 0L28 43q-4-2 1-4Z" />
      <path className="domain-mark__infill" d="m32 43 40-26 11 4-42 27 9 5 42-28 9 5-42 28 9 4 42-28 8 5-40 26" />
      <path className="domain-mark__perimeter" d="m24 39 44-25q5-3 10 0l45 23q6 3 0 6L78 68q-5 3-10 0L24 45q-5-3 0-6Z" />
      <path className="domain-mark__layer-seam" d={layerEdges} transform="translate(0 -27)" />
    </g>
    <g className="domain-mark__nozzle">
      <path className="domain-mark__extrusion" d="M104 30v5l-8 5" />
      <path className="domain-mark__nozzle-back" d="m99 14 8-4 9 4v9l-8 5-4 5-5-3-4-8 4-3Z" />
      <path className="domain-mark__nozzle-front" d="m93 14 11 5v14l-5-3-6-8Z" />
      <path className="domain-mark__nozzle-top" d="m93 14 11-6 12 6-12 6Z" />
      <path className="domain-mark__nozzle-shaft" d="M99 5c0-3 10-3 10 0v10c0 3-10 3-10 0Z" />
      <ellipse className="domain-mark__nozzle-top" cx="104" cy="5" rx="5" ry="2.3" />
      <path className="domain-mark__nozzle-detail" d="m94 19 10 5 11-6m-16 7 5 3 5-3m-7-16v4" />
    </g>
  </>;
}

export function DomainMark({ domain, className }) {
  const Graphic = { materials: Spool, process: PrintedLayers }[domain];

  if (!Graphic) return null;

  return <svg className={['domain-mark', className].filter(Boolean).join(' ')}
    viewBox="0 0 156 104" aria-hidden="true" focusable="false">
    <Graphic />
  </svg>;
}
