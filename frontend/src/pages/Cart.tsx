import { useQueries } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../cart'
import { Money, Photo } from '../components/parts'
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

  if (lines.length === 0)
    return <div className="panel"><h1>Your cart</h1><Empty>Your cart is empty.</Empty><Link to="/">Back to the shop</Link></div>

  return (
    <div className="panel">
      <h1>Your cart</h1>
      <table>
        <tbody>
          {rows.map(({ line, product: p }) => (
            <tr key={line.id} data-testid="cart-line">
              <td><Photo product={p!} size="thumb" /></td>
              <td>{p!.name}</td>
              <td><Money value={p!.price} /></td>
              <td>
                <input type="number" aria-label={`Quantity of ${p!.name}`} min={1} max={p!.stock} value={line.quantity}
                  onChange={(e) => setQty(line.id, Math.min(Number(e.target.value) || 1, p!.stock))} />
              </td>
              <td><Money value={p!.price * line.quantity} /></td>
              <td><button onClick={() => remove(line.id)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="totals">
        <dt>Subtotal</dt><dd><Money value={subtotal} /></dd>
        <dt>Shipping</dt><dd>{shipping === 0 ? 'Free' : <Money value={shipping} />}</dd>
        <dt>Total</dt><dd data-testid="cart-total"><Money value={subtotal + shipping} /></dd>
      </dl>
      <Link to="/checkout" className="button primary">Checkout</Link>
    </div>
  )
}
