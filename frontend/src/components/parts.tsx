import { Link, NavLink } from 'react-router-dom'
import { useCart, cartCount } from '../cart'
import { GRADES, formatMoney } from '../format'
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

