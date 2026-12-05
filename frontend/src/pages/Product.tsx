import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useCart } from '../cart'
import { Loading } from '../components/pixel/Empty'
import { PixelIcon, categoryIcon } from '../components/pixel/PixelIcon'
import { Battery, ErrorText, GradeBadge, Money, Photo, Stepper } from '../components/parts'

function Related({ id, category }: { id: string; category: string }) {
  const { data } = useQuery({ queryKey: ['products', '', category, '', ''], queryFn: () => api.products({ category }) })
  const others = (data ?? []).filter((p) => p.id !== id).slice(0, 4)
  if (others.length === 0) return null
  return (
    <section className="related">
      <h2>More {category.toLowerCase()} devices</h2>
      <div className="grid">
        {others.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="card">
            <Photo product={p} />
            <div className="card-body">
              <h3><PixelIcon name={categoryIcon(p.category)} size={18} color="#118AB2" /> {p.name}</h3>
              <div className="row"><GradeBadge grade={p.grade} /><Battery value={p.battery} /><Money value={p.price} /></div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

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
    <>
      <Link to="/" className="back">Back to the shop</Link>
      <div className="panel detail">
        <Photo product={p} size="large" />
        <div>
          <p className="muted"><PixelIcon name={categoryIcon(p.category)} size={18} color="#118AB2" /> {p.category}</p>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <p><GradeBadge grade={p.grade} long /></p>
          <p>Battery: <Battery value={p.battery} bar /></p>
          <p className="price"><Money value={p.price} /></p>
          <p>
            {soldOut ? <span className="soldout">Sold out</span> : <>In stock: <span className="mono">{p.stock}</span></>}
            {!soldOut && p.stock <= 3 && <span className="lowstock">Only {p.stock} left</span>}
          </p>
          {!soldOut && (
            <div className="row">
              <Stepper label="Quantity" value={Math.min(qty, Math.max(room, 1))} max={Math.max(room, 1)} onChange={setQty} />
              <button className="primary" disabled={room < 1}
                onClick={() => { add(p.id, qty, p.stock); navigate('/cart') }}>
                Add to cart
              </button>
            </div>
          )}
          {inCart > 0 && <p className="muted">{inCart} already in your cart.</p>}
          {!soldOut && room < 1 && <p className="muted">All available units are already in your cart.</p>}
        </div>
      </div>
      <Related id={p.id} category={p.category} />
    </>
  )
}
