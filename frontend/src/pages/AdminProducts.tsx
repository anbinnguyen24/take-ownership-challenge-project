import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { NavLink } from 'react-router-dom'
import { api, type Product, type ProductInput } from '../api'
import { Battery, ErrorText, GradeBadge, Money } from '../components/parts'
import { CATEGORIES, GRADES } from '../format'

export function AdminNav() {
  const { data } = useQuery({ queryKey: ['overview'], queryFn: api.overview })
  return (
    <>
      <nav className="subnav">
        <NavLink to="/admin/products">Products</NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
      </nav>
      {data && (
        <div className="stats">
          <div className="panel"><span className="muted">Revenue</span><strong><Money value={data.revenue} /></strong></div>
          <div className="panel"><span className="muted">Orders</span><strong className="mono">{data.orders}</strong></div>
          <div className="panel">
            <span className="muted">Low stock (3 or fewer)</span><strong className="mono">{data.low_stock}</strong>
            {data.low_items.length > 0 && (
              <small className="muted">{data.low_items.slice(0, 3).map((i) => `${i.name} (${i.stock})`).join(', ')}{data.low_items.length > 3 ? ' ...' : ''}</small>
            )}
          </div>
        </div>
      )}
    </>
  )
}

type FormValues = Omit<ProductInput, 'battery' | 'image'> & { battery: string; image: string }

function ProductForm({ product, onDone }: { product: Product | null; onDone: () => void }) {
  const qc = useQueryClient()
  const { data: images = [] } = useQuery({ queryKey: ['images'], queryFn: api.images })
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      name: product?.name ?? '', category: (product?.category ?? 'Laptop') as FormValues['category'],
      grade: product?.grade ?? 'A', battery: product?.battery?.toString() ?? '',
      price: product?.price ?? 0, stock: product?.stock ?? 0,
      description: product?.description ?? '', image: product?.image ?? '',
    },
  })
  const save = useMutation({
    mutationFn: (v: FormValues) => {
      const body: ProductInput = {
        ...v, price: Number(v.price), stock: Number(v.stock),
        battery: v.category === 'Accessory' || v.battery === '' ? null : Number(v.battery),
        image: v.image || null,
      }
      return product ? api.updateProduct(product.id, body) : api.createProduct(body)
    },
    onSuccess: () => { qc.invalidateQueries(); onDone() },
  })
  const isAccessory = watch('category') === 'Accessory'

  return (
    <form className="panel form" noValidate onSubmit={handleSubmit((v) => save.mutate(v))}>
      <h2>{product ? 'Edit product' : 'Add product'}</h2>
      <label>Name
        <input {...register('name', { required: 'Name is required' })} />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </label>
      <label>Category
        <select {...register('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </label>
      <label>Condition grade
        <select {...register('grade')}>
          {Object.entries(GRADES).map(([k, g]) => <option key={k} value={k}>{g.label} · {g.meaning}</option>)}
        </select>
      </label>
      {!isAccessory && (
        <label>Battery (0 to 100)
          <input type="number" {...register('battery', {
            required: 'Battery is required for this category',
            min: { value: 0, message: 'Use 0 to 100' }, max: { value: 100, message: 'Use 0 to 100' },
            validate: (v) => Number.isInteger(Number(v)) || 'Use a whole number',
          })} />
          {errors.battery && <span className="error">{errors.battery.message}</span>}
        </label>
      )}
      <label>Price (VND)
        <input type="number" {...register('price', { required: true, min: 0 })} />
      </label>
      <label>Stock
        <input type="number" {...register('stock', { required: true, min: 0 })} />
      </label>
      <label>Description
        <textarea rows={3} {...register('description')} />
      </label>
      <label>Photo
        <select {...register('image')}>
          <option value="">No photo</option>
          {images.map((i) => <option key={i} value={i}>{i.replace('images/', '')}</option>)}
        </select>
      </label>
      <ErrorText error={save.error} />
      <div className="row">
        <button className="primary" disabled={save.isPending}>Save</button>
        <button type="button" onClick={onDone}>Cancel</button>
      </div>
    </form>
  )
}

export default function AdminProducts() {
  const qc = useQueryClient()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const { data, error } = useQuery({
    queryKey: ['products', q, category, '', ''],
    queryFn: () => api.products({ q, category }),
    placeholderData: keepPreviousData,
  })
  const [editing, setEditing] = useState<Product | null | 'new'>(null)
  const del = useMutation({ mutationFn: api.deleteProduct, onSuccess: () => qc.invalidateQueries() })

  return (
    <>
      <AdminNav />
      {editing !== null && (
        <ProductForm key={editing === 'new' ? 'new' : editing.id} product={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)} />
      )}
      <div className="panel">
        <div className="row between">
          <h1>Products</h1>
          <button className="primary" onClick={() => setEditing('new')}>Add product</button>
        </div>
        <div className="row filter-row">
          <input aria-label="Search products" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <span className="muted">{data ? `${data.length} products` : ''}</span>
        </div>
        <ErrorText error={error ?? del.error} />
        {data?.length === 0 && <p className="muted">No products match.</p>}
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Grade</th><th>Battery</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {data?.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td><GradeBadge grade={p.grade} /></td>
                <td><Battery value={p.battery} /></td>
                <td><Money value={p.price} /></td>
                <td>
                  <span className="mono">{p.stock}</span>{' '}
                  {p.stock === 0 ? <span className="soldout">Sold out</span> : p.stock <= 3 && <span className="lowstock">Low</span>}
                </td>
                <td className="row">
                  <button onClick={() => setEditing(p)}>Edit</button>
                  <button className="danger" onClick={() => window.confirm(`Delete ${p.name}?`) && del.mutate(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
