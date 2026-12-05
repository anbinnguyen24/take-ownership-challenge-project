import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../cart'
import { Loading } from '../components/pixel/Empty'
import { Battery, ErrorText, GradeBadge, Money, Photo } from '../components/parts'

export default function Product() {
  const { id = '' } = useParams()
  const { data: p, error } = useQuery({ queryKey: ['product', id], queryFn: () => api.product(id) })
  const { lines, add } = useCart()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)

  if (error) return <ErrorText error={error} />
  if (!p) return <Loading />
  const inCart = lines.find((l) => l.id === p.id)?.quantity ?? 0
  const room = p.stock - inCart
  const soldOut = p.stock === 0

  return (
    <div className="panel detail">
      <Photo product={p} size="large" />
      <div>
        <h1>{p.name}</h1>
        <p>{p.description}</p>
        <p><GradeBadge grade={p.grade} long /></p>
        <p>Battery: <Battery value={p.battery} bar /></p>
        <p className="price"><Money value={p.price} /></p>
        <p>{soldOut ? <span className="soldout">Sold out</span> : <>In stock: <span className="mono">{p.stock}</span></>}</p>
        {!soldOut && (
          <div className="row">
            <input
              type="number" aria-label="Quantity" min={1} max={Math.max(room, 1)} value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(Number(e.target.value) || 1, Math.max(room, 1))))}
            />
            <button className="primary" disabled={room < 1}
              onClick={() => { add(p.id, qty, p.stock); navigate('/cart') }}>
              Add to cart
            </button>
          </div>
        )}
        {!soldOut && room < 1 && <p className="muted">All available units are already in your cart.</p>}
      </div>
    </div>
  )
}
