import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import { AdminNav } from './AdminProducts'
import { ErrorText, Money } from '../components/parts'
import { STATUSES } from '../format'

export default function AdminOrders() {
  const qc = useQueryClient()
  const { data, error } = useQuery({ queryKey: ['orders'], queryFn: () => api.orders() })
  const change = useMutation({
    mutationFn: (v: { code: string; status: string }) => api.setStatus(v.code, v.status),
    onSuccess: () => qc.invalidateQueries(),
  })
  return (
    <>
      <AdminNav />
      <div className="panel">
        <h1>Orders</h1>
        <ErrorText error={error ?? change.error} />
        {data?.length === 0 && <p className="muted">No orders yet.</p>}
        {data && data.length > 0 && (
          <table>
            <thead><tr><th>Code</th><th>Customer</th><th>Created</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.code}>
                  <td className="mono">{o.code}</td>
                  <td>{o.customer_name}<br /><span className="muted">{o.phone}</span></td>
                  <td>{new Date(o.created_at + 'Z').toLocaleString('en-GB')}</td>
                  <td><Money value={o.total} /></td>
                  <td>
                    <select aria-label={`Status of ${o.code}`} value={o.status} disabled={o.status === 'Cancelled'}
                      onChange={(e) => change.mutate({ code: o.code, status: e.target.value })}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
