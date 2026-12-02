import { useId } from 'react'
import './SpecimenFigure.css'

function Leader({ point, elbow, end, children, left = false, highlight = false }) {
  return (
    <g className={highlight ? "specimen-leader specimen-leader-highlight" : "specimen-leader"}>
      <path d={`M${point} L${elbow} H${end}`} />
      <circle cx={point[0]} cy={point[1]} r="1.9" />
      <text x={end + (left ? -7 : 7)} y={elbow[1]} dy=".35em" textAnchor={left ? 'end' : 'start'}>
        {children}
      </text>
    </g>
  )
}

const windings = Array.from({ length: 15 }, (_, turn) => {
  const y = 43 + turn * 3.1
  return `M113 ${y} C113 ${y + 15},139 ${y + 27},172 ${y + 27} S231 ${y + 15},231 ${y}`
}).join(' ')

function Spool({ id }) {
  return (
    <>
      <defs>
        <path id={id} d="M172 17a66 27 0 1 1 0 54a66 27 0 1 1 0-54z M172 33a25 10 0 1 0 0 20a25 10 0 1 0 0-20z" />
      </defs>
      <g className="specimen-construction">
        <path d="M172 6V130 M95 93H249" />
        <ellipse cx="172" cy="93" rx="75" ry="33" />
      </g>
      <path className="specimen-side" d="M106 89v6c0 15 30 27 66 27s66-12 66-27v-6" />
      <ellipse className="specimen-top" cx="172" cy="89" rx="66" ry="27" />
      <path className="specimen-side" d="M112 44h120v44c0 14-27 25-60 25s-60-11-60-25z" />
      <path className="specimen-detail specimen-winding" d={windings} />
      <path className="specimen-tail-shadow" d="M229 91c10 1 9 10 21 14s20 15 3 21c-7 2-16 1-21-2" />
      <path className="specimen-tail" d="M229 91c10 1 9 10 21 14s20 15 3 21c-7 2-16 1-21-2" />
      <path className="specimen-side" d="M106 44v5c0 15 30 27 66 27s66-12 66-27v-5" />
      <ellipse className="specimen-hole" cx="172" cy="43" rx="25" ry="10" />
      <path className="specimen-detail" d="M150 48c10-8 34-8 44 0" />
      <use className="specimen-top" href={`#${id}`} fillRule="evenodd" />
      <ellipse className="specimen-detail" cx="172" cy="44" rx="61" ry="23" />
      <ellipse className="specimen-detail" cx="172" cy="43" rx="31" ry="13" />
      <g className="specimen-hole">
        <path d="M117 41c3-6 9-10 17-12l6 4c-6 2-10 5-12 9z M205 30c8 2 14 6 17 11l-11 2c-3-4-7-7-12-8z M157 59c9 2 22 2 30 0l6 4c-12 3-28 3-41 0z" />
      </g>
      <path className="specimen-detail" d="M118 44l5 1m-3 4 5 1m-2 4 5 1m90-10 5-1m-7 6 5-1m-8 6 5-1" />
      <Leader point={[151, 42]} elbow={[90, 22]} end={76} left>中心孔</Leader>
      <Leader point={[119, 83]} elbow={[90, 91]} end={76} left>绕丝层</Leader>
      <Leader point={[250, 105]} elbow={[275, 82]} end={289} highlight>丝径</Leader>
      <path className="specimen-gauge" d="m243 99-3 6m10-3-3 6" />
    </>
  )
}

const project = (x, y, z) => [149 + x - y, 106 + (x + y) * 0.28 - z]
const vertices = (plan, z) => plan.map(([x, y]) => project(x, y, z)).join(' ')
const outline = [[0, 0], [100, 0], [100, 48], [0, 48]]
const wallPlan = [[0, 0], [100, 0], [100, 48], [91, 48], [91, 8], [8, 8], [8, 48], [0, 48]]

function Plate({ height, thickness }) {
  const [rear, right, front, left] = outline
  return (
    <>
      <polygon className="specimen-side" points={vertices([left, front], height) + ' ' + vertices([front, left], height - thickness)} />
      <polygon className="specimen-side-alt" points={vertices([front, right], height) + ' ' + vertices([right, front], height - thickness)} />
      <polygon className="specimen-top" points={vertices([rear, right, front, left], height)} />
    </>
  )
}

function Coupon() {
  const sparseRibs = [20, 35, 50, 65, 80]
  const hatchPaths = Array.from({ length: 15 }, (_, row) => {
    const x = 5 + row * 6.4
    return `M${project(x, 5, 98)} L${project(x, 43, 98)}`
  }).join(' ')

  return (
    <>
      <g className="specimen-construction">
        {outline.map(([x, y]) => <path key={`${x}-${y}`} d={`M${project(x, y, 102)} L${project(x, y, 9)}`} />)}
      </g>
      <Plate height={29} thickness={5} />
      <g className="specimen-lattice">
        {sparseRibs.map(x => <path key={x} d={`M${project(x, 9, 37)} L${project(x, 45, 37)} L${project(x, 45, 30)}`} />)}
        {[15, 30, 45].map(y => <path key={y} d={`M${project(9, y, 37)} L${project(91, y, 37)} L${project(91, y, 30)}`} />)}
      </g>
      <polygon className="specimen-side" points={vertices([[100, 0], [100, 48]], 65) + ' ' + vertices([[100, 48], [100, 0]], 52)} />
      <polygon className="specimen-side-alt" points={vertices([[0, 48], [8, 48]], 65) + ' ' + vertices([[8, 48], [0, 48]], 52)} />
      <polygon className="specimen-side-alt" points={vertices([[91, 48], [100, 48]], 65) + ' ' + vertices([[100, 48], [91, 48]], 52)} />
      <polygon className="specimen-side" points={vertices([[8, 8], [91, 8]], 65) + ' ' + vertices([[91, 8], [8, 8]], 52)} />
      <polygon className="specimen-side-alt" points={vertices([[8, 48], [8, 8]], 65) + ' ' + vertices([[8, 8], [8, 48]], 52)} />
      <polygon className="specimen-top" points={vertices(wallPlan, 65)} />
      <path className="specimen-detail" d={`M${project(100, 0, 58)} L${project(100, 48, 58)} M${project(8, 8, 58)} L${project(91, 8, 58)}`} />
      <Plate height={98} thickness={7} />
      <polygon className="specimen-detail" points={vertices([[5, 5], [95, 5], [95, 43], [5, 43]], 98)} />
      <path className="specimen-detail" d={hatchPaths} />
      <Leader point={project(48, 38, 98)} elbow={[91, 22]} end={76} left>顶壳</Leader>
      <Leader point={project(100, 21, 58)} elbow={[272, 76]} end={289}>外墙</Leader>
      <Leader point={project(35, 45, 37)} elbow={[91, 111]} end={76} left>稀疏填充</Leader>
    </>
  )
}

export function SpecimenFigure({ kind }) {
  const id = useId()
  const material = kind === 'material'

  return (
    <svg className="specimen-figure" viewBox="0 0 360 138" width="360" height="138" role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>{material ? '熔融挤出打印丝盘示意图，标出中心孔、绕丝层与丝径' : '打印试块爆炸剖面图，标出顶壳、外墙与稀疏填充'}</title>
      <path className="specimen-registration" d="M8 19V8h11m322 0h11v11M8 119v11h11m322 0h11v-11" />
      {material ? <Spool id={`${id}-flange`} /> : <Coupon />}
    </svg>
  )
}
