export function PixelBattery({ value }: { value: number }) {
  const filled = Math.round(value / 10)
  const level = value >= 70 ? 'high' : value >= 30 ? 'mid' : 'low'
  return (
    <span className={`pixel-battery ${level}`} role="img" aria-label={`Battery ${value} percent`}>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < filled ? 'on' : ''} />
      ))}
      <b className="mono">{value}%</b>
    </span>
  )
}
