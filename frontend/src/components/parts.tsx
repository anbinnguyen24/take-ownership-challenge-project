import { Link, NavLink } from 'react-router-dom'
import { useCart, cartCount } from '../cart'
import { FREE_SHIPPING_FROM, GRADES, STATUS_CLASS, formatMoney } from '../format'
import type { Product } from '../api'
import { KiroGhost } from './pixel/KiroGhost'
import { PixelBattery } from './pixel/PixelBattery'
import { PixelCloud } from './pixel/PixelCloud'
import { PixelIcon } from './pixel/PixelIcon'

export const Money = ({ value }: { value: number }) => <span className="mono">{formatMoney(value)}</span>

export function GradeBadge({ grade, long }: { grade: string; long?: boolean }) {
  const g = GRADES[grade]
  return (
    <span className={`badge grade-${grade}`}>
      {long ? `${g.label} · ${g.meaning}` : g.label}
    </span>
  )
}

export function Battery({ value, bar }: { value: number | null; bar?: boolean }) {
  if (value === null) return <span className="muted">No battery</span>
  if (bar) return <PixelBattery value={value} />
  return <span className="mono">{value}%</span>
}

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <span className="sky-cloud c1"><PixelCloud width={132} /></span>
      <span className="sky-cloud c2"><PixelCloud width={96} /></span>
      <span className="sky-cloud c3"><PixelCloud width={176} /></span>
      <span className="sky-cloud c4"><PixelCloud width={110} /></span>
    </div>
  )
}

export const Footer = () => <footer className="footer">Made with Kiro</footer>

export function Photo({ product, size = 'card' }: { product: Pick<Product, 'image' | 'name'>; size?: string }) {
  return product.image ? (
    <img className={`photo ${size}`} src={`/${product.image}`} alt={product.name} />
  ) : (
    <div className={`photo ${size} empty`}>No photo</div>
  )
}

export function Header() {
  const { lines } = useCart()
  return (
    <header className="header">
      <div className="wrap header-row">
        <Link to="/" className="brand">
          <span className="header-ghost ghost-bob"><KiroGhost size={28} /></span>
          Take Ownership
        </Link>
        <nav>
          <NavLink to="/" end><PixelIcon name="laptop" size={18} /> Shop</NavLink>
          <NavLink to="/lookup"><PixelIcon name="search" size={18} /> My orders</NavLink>
          <NavLink to="/admin/products"><PixelIcon name="box" size={18} /> Admin</NavLink>
          <NavLink to="/cart" className="cart-link">
            <PixelIcon name="cart" size={18} /> Cart <span className="count mono" data-testid="cart-count">{cartCount(lines)}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export const ErrorText = ({ error }: { error: unknown }) =>
  error ? <p className="error" role="alert">{(error as Error).message}</p> : null


export const StatusBadge = ({ status }: { status: string }) => (
  <span className={`badge status ${STATUS_CLASS[status] ?? ''}`}>{status}</span>
)

/** Plus and minus buttons around a number. Keeps the value between min and max. */
export function Stepper({ value, min = 1, max, onChange, label }: {
  value: number; min?: number; max: number; onChange: (v: number) => void; label: string
}) {
  const set = (v: number) => onChange(Math.max(min, Math.min(max, v)))
  return (
    <span className="stepper">
      <button type="button" aria-label="One less" title="One less" disabled={value <= min} onClick={() => set(value - 1)}>-</button>
      <input type="number" aria-label={label} min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value) || min)} />
      <button type="button" aria-label="One more" title="One more" disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </span>
  )
}

/** Shows how far the subtotal is from free shipping, in 10 pixel steps. */
export function ShippingMeter({ subtotal }: { subtotal: number }) {
  const left = FREE_SHIPPING_FROM - subtotal
  const filled = Math.min(10, Math.floor((subtotal / FREE_SHIPPING_FROM) * 10))
  return (
    <div className="ship-meter" data-testid="ship-meter">
      <span className="pixel-battery high" role="img" aria-label={`${filled} of 10 steps to free shipping`}>
        {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < filled ? 'on' : ''} />)}
      </span>
      <span>{left > 0 ? <>Add <Money value={left} /> more for free shipping.</> : 'Shipping is free for this order.'}</span>
    </div>
  )
}

export const SkeletonCards = ({ n = 8 }: { n?: number }) => (
  <div className="grid" aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="card skeleton"><div className="sk-photo" /><div className="sk-line" /><div className="sk-line short" /></div>
    ))}
  </div>
)

/** New, Shipping, Completed as three pixel steps. A cancelled order shows one line of text. */
export function OrderSteps({ status, compact }: { status: string; compact?: boolean }) {
  if (status === 'Cancelled') return compact ? null : <p className="muted">This order was cancelled.</p>
  const steps = ['New', 'Shipping', 'Completed']
  const at = steps.indexOf(status)
  return (
    <ol className={`steps ${compact ? 'compact' : ''}`} aria-label={`Order progress: ${status}`}>
      {steps.map((s, i) => <li key={s} className={i <= at ? 'done' : ''}><i />{s}</li>)}
    </ol>
  )
}
