import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { api, type Customer } from '../api'
import { useCart } from '../cart'
import { ErrorText, Money, ShippingMeter } from '../components/parts'
import { EMAIL_RE, PHONE_RE, previewShipping } from '../format'

export default function Checkout() {
  const { lines, clear } = useCart()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<Customer>()
  const place = useMutation({
    mutationFn: (c: Customer) => api.placeOrder(c, lines.map((l) => ({ product_id: l.id, quantity: l.quantity }))),
    onSuccess: (order) => {
      clear()
      qc.invalidateQueries()
      navigate(`/confirmation/${order.code}`, { state: order })
    },
  })

  const results = useQueries({ queries: lines.map((l) => ({ queryKey: ['product', l.id], queryFn: () => api.product(l.id) })) })
  const rows = lines.map((l, i) => ({ line: l, product: results[i].data })).filter((r) => r.product)
  const subtotal = rows.reduce((s, r) => s + r.product!.price * r.line.quantity, 0)
  const shipping = previewShipping(subtotal)

  if (lines.length === 0) return <div className="panel"><p>Your cart is empty.</p><Link to="/">Back to the shop</Link></div>

  const required = 'This field is required'
  return (
    <div className="cart-layout">
    <form className="panel form" noValidate onSubmit={handleSubmit((c) => place.mutate(c))}>
      <h1>Checkout</h1>
      <label>Name
        <input {...register('name', { required, validate: (v) => v.trim() !== '' || required })} />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </label>
      <label>Phone number
        <input inputMode="tel" {...register('phone', { required, pattern: { value: PHONE_RE, message: 'Use 10 digits starting with 0' } })} />
        {errors.phone && <span className="error">{errors.phone.message}</span>}
      </label>
      <label>Email
        <input type="email" {...register('email', { required, pattern: { value: EMAIL_RE, message: 'Use an address like name@domain.com' } })} />
        {errors.email && <span className="error">{errors.email.message}</span>}
      </label>
      <label>Address
        <input {...register('address', { required, validate: (v) => v.trim() !== '' || required })} />
        {errors.address && <span className="error">{errors.address.message}</span>}
      </label>
      <ErrorText error={place.error} />
      <button className="primary" disabled={place.isPending}>Place order</button>
      <p className="muted">No online payment. We contact you to arrange it.</p>
    </form>
    <aside className="panel summary">
      <h2>Your order</h2>
      <ul className="lines">
        {rows.map(({ line, product: p }) => (
          <li key={line.id}><span>{line.quantity} x {p!.name}</span></li>
        ))}
      </ul>
      <ShippingMeter subtotal={subtotal} />
      <dl className="totals">
        <dt>Shipping</dt><dd>{shipping === 0 ? 'Free' : <Money value={shipping} />}</dd>
        <dt>Total</dt><dd><Money value={subtotal + shipping} /></dd>
      </dl>
      <Link to="/cart" className="plain">Edit cart</Link>
    </aside>
    </div>
  )
}
