import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../api'
import { ErrorText, Money } from '../components/parts'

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
                <td>{new Date(o.created_at).toLocaleDateString('en-GB')}</td>
                <td><Money value={o.total} /></td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
