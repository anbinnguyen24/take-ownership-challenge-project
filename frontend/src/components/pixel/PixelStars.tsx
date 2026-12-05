function Star({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g fill={fill}>
      <rect x={x + 1} y={y} width="1" height="3" />
      <rect x={x} y={y + 1} width="3" height="1" />
    </g>
  )
}

export function PixelStars({ width = 120 }: { width?: number }) {
  return (
    <svg viewBox="0 0 30 8" width={width} shapeRendering="crispEdges" aria-hidden="true">
      <Star x={1} y={2} fill="#FFC145" />
      <Star x={13} y={0} fill="#06D6A0" />
      <Star x={25} y={3} fill="#F78C6B" />
    </svg>
  )
}
