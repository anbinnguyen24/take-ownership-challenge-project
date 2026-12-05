import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Fragment, useState } from 'react'
import { api } from '../api'
import { AdminNav } from './AdminProducts'
import { ErrorText, Money, StatusBadge } from '../components/parts'
import { Empty } from '../components/pixel/Empty'
import { NEXT_STATUS, STATUSES, formatDate } from '../format'

export default function AdminOrders() {
  const qc = useQueryClient()
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const { data, error } = useQuery({
    queryKey: ['orders', status, q],
    queryFn: () => api.orders('', status, q),
    placeholderData: keepPreviousData,
  })
  const { data: overview } = useQuery({ queryKey: ['overview'], queryFn: api.overview })
  const change = useMutation({
    mutationFn: (v: { code: string; status: string }) => api.setStatus(v.code, v.status),
    onSuccess: () => qc.invalidateQueries(),
  })
  const count = (s: string) => overview?.by_status[s] ?? 0

  return (
    <>
      <AdminNav />
      <div className="panel">
        <h1>Orders</h1>
        <div className="row filter-row">
          <button type="button" className={`chip ${status === '' ? 'on' : ''}`} aria-pressed={status === ''} onClick={() => setStatus('')}>
            All <span className="mono">{overview?.orders ?? 0}</span>
          </button>
          {STATUSES.map((s) => (
            <button key={s} type="button" className={`chip ${status === s ? 'on' : ''}`} aria-pressed={status === s}
              onClick={() => setStatus(status === s ? '' : s)}>
              {s} <span className="mono">{count(s)}</span>
            </button>
          ))}
          <input aria-label="Search orders" placeholder="Code, name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <ErrorText error={error ?? change.error} />
        {data?.length === 0 && <Empty>{status || q ? 'No orders match.' : 'No orders yet.'}</Empty>}
        {data && data.length > 0 && (
          <table>
            <thead><tr><th>Code</th><th>Customer</th><th>Created</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.map((o) => {
                const next = NEXT_STATUS[o.status] ?? []
                const shown = open === o.code
                return (
                  <Fragment key={o.code}>
                    <tr>
                      <td className="mono">{o.code}</td>
                      <td>{o.customer_name}<br /><span className="muted">{o.phone}</span></td>
                      <td>{formatDate(o.created_at)}</td>
                      <td><Money value={o.total} /></td>
                      <td>
                        <StatusBadge status={o.status} />{' '}
                        {next.length > 0 && (
                          <select aria-label={`Status of ${o.code}`} value="" disabled={change.isPending}
                            onChange={(e) => e.target.value && change.mutate({ code: o.code, status: e.target.value })}>
                            <option value="">Move to...</option>
                            {next.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        )}
                      </td>
                      <td>
                        <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? null : o.code)}>
                          {shown ? 'Hide' : 'Details'}
                        </button>
                      </td>
                    </tr>
                    {shown && (
                      <tr className="detail-row">
                        <td colSpan={6}>
                          <div className="order-detail">
                            <div>
                              <h3>Customer</h3>
                              <p>{o.customer_name}<br />{o.phone}<br />{o.email}<br />{o.address}</p>
                            </div>
                            <div>
                              <h3>Items</h3>
                              <ul className="lines">
                                {o.items.map((i) => (
                                  <li key={i.product_id}>
                                    <span>{i.quantity} x {i.product_name}</span>
                                    <Money value={i.unit_price * i.quantity} />
                                  </li>
                                ))}
                                <li><span className="muted">Shipping</span>{o.shipping_fee === 0 ? 'Free' : <Money value={o.shipping_fee} />}</li>
                                <li className="sum"><span>Total</span><Money value={o.total} /></li>
                              </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
