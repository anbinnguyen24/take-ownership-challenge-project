export function PixelCloud({ width = 132 }: { width?: number }) {
  return (
    <svg viewBox="0 0 22 7" width={width} fill="#fff" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="6" y="0" width="4" height="1" />
      <rect x="13" y="0" width="4" height="1" />
      <rect x="5" y="1" width="6" height="1" />
      <rect x="12" y="1" width="6" height="1" />
      <rect x="2" y="2" width="18" height="1" />
      <rect x="1" y="3" width="20" height="1" />
      <rect x="0" y="4" width="22" height="1" />
      <rect x="1" y="5" width="20" height="1" />
      <rect x="3" y="6" width="16" height="1" fill="#CDD8DB" />
    </svg>
  )
}

