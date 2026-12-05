export function KiroGhost({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 11 10" width={size} shapeRendering="crispEdges" aria-hidden="true">
      <g fill="#9046FF">
        <rect x="3" y="0" width="5" height="1" />
        <rect x="2" y="1" width="7" height="1" />
        <rect x="1" y="2" width="9" height="7" />
        <rect x="1" y="9" width="2" height="1" />
        <rect x="4" y="9" width="3" height="1" />
        <rect x="8" y="9" width="2" height="1" />
      </g>
      <g fill="#fff">
        <rect x="3" y="3" width="1" height="2" />
        <rect x="7" y="3" width="1" height="2" />
      </g>
    </svg>
  )
}
