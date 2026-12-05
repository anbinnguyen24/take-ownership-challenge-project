import { useLocation, Link } from 'react-router-dom'
import type { Order } from '../api'
import { Money } from '../components/parts'
import { KiroGhost } from '../components/pixel/KiroGhost'
import { PixelStars } from '../components/pixel/PixelStars'

export default function Confirmation() {
  const order = useLocation().state as Order | null
  return (
    <div className="panel confirm">
      <div className="ghost-seat">
        <span className="ghost-bob"><KiroGhost size={44} /></span>
        <PixelStars width={120} />
      </div>
      <h1>Order placed</h1>
      {order ? (
        <>
          <p>Order code: <strong className="mono" data-testid="order-code">{order.code}</strong></p>
          <p>Total: <Money value={order.total} /></p>
          <p className="muted">Keep this code. You can look up your orders by phone number.</p>
        </>
      ) : (
        <p>Use "My orders" to find your order.</p>
      )}
      <Link to="/" className="button">Back to the shop</Link>
    </div>
  )
}
