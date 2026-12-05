import { Link, NavLink } from 'react-router-dom'
import { useCart, cartCount } from '../cart'
import { GRADES, formatMoney } from '../format'
import type { Product } from '../api'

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
  return (
    <span className="battery">
      <span className="mono">{value}%</span>
      {bar && (
        <span className="bar" role="img" aria-label={`Battery ${value} percent`}>
          <span style={{ width: `${value}%` }} />
        </span>
      )}
    </span>
  )
}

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
        <Link to="/" className="brand">Take Ownership</Link>
        <nav>
          <NavLink to="/" end>Shop</NavLink>
          <NavLink to="/lookup">My orders</NavLink>
          <NavLink to="/admin/products">Admin</NavLink>
          <NavLink to="/cart" className="cart-link">
            Cart <span className="count mono" data-testid="cart-count">{cartCount(lines)}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export const ErrorText = ({ error }: { error: unknown }) =>
  error ? <p className="error" role="alert">{(error as Error).message}</p> : null
