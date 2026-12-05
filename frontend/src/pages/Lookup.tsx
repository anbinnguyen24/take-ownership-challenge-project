import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../api'
import { ErrorText, Money, OrderSteps, StatusBadge } from '../components/parts'
import { formatDate } from '../format'

export default function Lookup() {
  const [input, setInput] = useState('')
  const [phone, setPhone] = useState('')
  const { data, error } = useQuery({ queryKey: ['lookup', phone], queryFn: () => api.orders(phone), enabled: !!phone })
  return (
    <div className="panel">
      <h1>Find your orders</h1>
      <form className="row" onSubmit={(e) => { e.preventDefault(); setPhone(input.trim()) }}>
        <input aria-label="Phone number" placeholder="Phone number" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="primary">Search</button>
      </form>
      <ErrorText error={error} />
      {data?.length === 0 && <p className="muted">No orders for this phone number.</p>}
      {data && data.length > 0 && (
        <table>
          <thead><tr><th>Code</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {data.map((o) => (
              <tr key={o.code}>
                <td className="mono">{o.code}</td>
                <td>{formatDate(o.created_at)}</td>
                <td><Money value={o.total} /></td>
                <td><StatusBadge status={o.status} /><OrderSteps status={o.status} compact /><span className="muted">{o.items.map((i) => `${i.quantity} x ${i.product_name}`).join(', ')}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
