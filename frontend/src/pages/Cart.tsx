import { useQueries } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../cart'
import { Money, Photo, ShippingMeter, Stepper } from '../components/parts'
import { Empty } from '../components/pixel/Empty'
import { previewShipping } from '../format'

/** Display totals only. The backend recomputes everything when the order is saved. */
export default function Cart() {
  const { lines, setQty, remove } = useCart()
  const results = useQueries({
    queries: lines.map((l) => ({ queryKey: ['product', l.id], queryFn: () => api.product(l.id) })),
  })
  const rows = lines.map((l, i) => ({ line: l, product: results[i].data })).filter((r) => r.product)
  const subtotal = rows.reduce((s, r) => s + r.product!.price * r.line.quantity, 0)
  const shipping = previewShipping(subtotal)
  const units = rows.reduce((n, r) => n + r.line.quantity, 0)
  const problems = rows.filter((r) => r.product!.stock < 1 || r.line.quantity > r.product!.stock)

  if (lines.length === 0)
    return <div className="panel"><h1>Your cart</h1><Empty>Your cart is empty.</Empty><Link to="/">Back to the shop</Link></div>

  return (
    <div className="cart-layout">
      <div className="panel">
        <h1>Your cart <span className="muted mono">({units})</span></h1>
        <table>
          <tbody>
            {rows.map(({ line, product: p }) => (
              <tr key={line.id} data-testid="cart-line" className={p!.stock < 1 ? 'row-bad' : ''}>
                <td><Photo product={p!} size="thumb" /></td>
                <td>
                  <Link to={`/product/${p!.id}`} className="plain">{p!.name}</Link>
                  {p!.stock < 1 && <div className="error">Sold out. Remove it to continue.</div>}
                  {p!.stock >= 1 && line.quantity >= p!.stock && <div className="muted">Last {p!.stock} in stock</div>}
                </td>
                <td><Money value={p!.price} /></td>
                <td>
                  <Stepper label={`Quantity of ${p!.name}`} value={line.quantity} max={Math.max(p!.stock, 1)}
                    onChange={(v) => setQty(line.id, v)} />
                </td>
                <td><Money value={p!.price * line.quantity} /></td>
                <td><button onClick={() => remove(line.id)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className="panel summary">
        <h2>Order summary</h2>
        <ShippingMeter subtotal={subtotal} />
        <dl className="totals">
          <dt>Subtotal</dt><dd><Money value={subtotal} /></dd>
          <dt>Shipping</dt><dd>{shipping === 0 ? 'Free' : <Money value={shipping} />}</dd>
          <dt>Total</dt><dd data-testid="cart-total"><Money value={subtotal + shipping} /></dd>
        </dl>
        {problems.length > 0
          ? <button className="primary" disabled>Checkout</button>
          : <Link to="/checkout" className="button primary">Checkout</Link>}
        <Link to="/" className="plain">Keep shopping</Link>
      </aside>
    </div>
  )
}
