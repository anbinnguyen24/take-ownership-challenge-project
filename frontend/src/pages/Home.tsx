import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Battery, ErrorText, GradeBadge, Money, Photo, SkeletonCards } from '../components/parts'
import { Empty } from '../components/pixel/Empty'
import { KiroGhost } from '../components/pixel/KiroGhost'
import { PixelCloud } from '../components/pixel/PixelCloud'
import { PixelIcon, categoryIcon } from '../components/pixel/PixelIcon'
import { CATEGORIES, GRADES } from '../format'

export default function Home() {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const { data, error, isLoading } = useQuery({
    queryKey: ['products', q, category, grade, sort],
    queryFn: () => api.products({ q, category, grade, sort }),
    placeholderData: keepPreviousData,
  })
  const filtered = !!(q || category || grade || sort)

  return (
    <>
      <section className="hero">
        <div>
          <h1>Refurbished devices</h1>
          <p className="tagline">Every device shows its condition grade and battery health.</p>
          <div className="row hero-icons">
            {CATEGORIES.map((c) => <button key={c} type="button" className={`chip ${category === c ? 'on' : ''}`} aria-pressed={category === c} onClick={() => setCategory(category === c ? '' : c)}><PixelIcon name={categoryIcon(c)} size={20} /> {c}</button>)}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-cloud a"><PixelCloud width={120} /></span>
          <span className="hero-cloud b"><PixelCloud width={80} /></span>
          <span className="ghost-bob"><KiroGhost size={72} /></span>
        </div>
      </section>
      <div className="panel filters">
        <input aria-label="Search by name" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">All grades</option>
          {Object.entries(GRADES).map(([k, g]) => <option key={k} value={k}>{g.label} · {g.meaning}</option>)}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort: default</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="battery_desc">Battery: high to low</option>
          <option value="battery_asc">Battery: low to high</option>
        </select>
      </div>
      <div className="result-bar">
        <span className="muted" aria-live="polite">{data ? `${data.length} ${data.length === 1 ? 'device' : 'devices'}` : ''}</span>
        {filtered && <button type="button" onClick={() => { setQ(''); setCategory(''); setGrade(''); setSort('') }}>Clear filters</button>}
      </div>
      <ErrorText error={error} />
      {isLoading && <SkeletonCards />}
      {data?.length === 0 && <Empty>No devices match.</Empty>}
      <div className="grid">
        {data?.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="card" data-testid="product-card">
            <Photo product={p} />
            <div className="card-body">
              <h3><PixelIcon name={categoryIcon(p.category)} size={18} color="#118AB2" /> {p.name}</h3>
              <div className="row">
                <GradeBadge grade={p.grade} />
                <Battery value={p.battery} />
              </div>
              <div className="row">
                <Money value={p.price} />
                {p.stock === 0 && <span className="soldout">Sold out</span>}
                {p.stock > 0 && p.stock <= 3 && <span className="lowstock">Only {p.stock} left</span>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}

