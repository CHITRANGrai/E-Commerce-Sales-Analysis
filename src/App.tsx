import { useMemo, useState } from 'react'
import raw from '../data/orders.csv?raw'
import { money, parseCsv } from './csv.ts'

type Order = {
  order_id: string
  order_date: string
  customer_id: string
  product_category: string
  quantity: string
  unit_price: string
  region: string
  revenue: number
  month: string
}

const rows: Order[] = parseCsv(raw).map((row) => ({
  order_id: row.order_id,
  order_date: row.order_date,
  customer_id: row.customer_id,
  product_category: row.product_category,
  quantity: row.quantity,
  unit_price: row.unit_price,
  region: row.region,
  revenue: Number(row.quantity) * Number(row.unit_price),
  month: row.order_date.slice(0, 7),
}))

function monthName(key: string) {
  const [year, month] = key.split('-')
  return new Date(Number(year), Number(month) - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' })
}

export default function App() {
  const [category, setCategory] = useState('All')
  const [region, setRegion] = useState('All')
  const [month, setMonth] = useState('All')
  const [picked, setPicked] = useState<number | null>(null)
  const categories = ['All', ...new Set(rows.map((row) => row.product_category))]
  const regions = ['All', ...new Set(rows.map((row) => row.region))]

  const scoped = useMemo(
    () => rows.filter((row) => (region === 'All' || row.region === region) && (month === 'All' || row.month === month)),
    [region, month],
  )
  const monthScope = useMemo(
    () => rows.filter((row) => (category === 'All' || row.product_category === category) && (region === 'All' || row.region === region)),
    [category, region],
  )
  const filtered = useMemo(
    () => scoped.filter((row) => category === 'All' || row.product_category === category),
    [category, scoped],
  )
  const revenue = filtered.reduce((sum, row) => sum + row.revenue, 0)
  const perLine = revenue / Math.max(filtered.length, 1)
  const byCategory = categories.filter((name) => name !== 'All').map((name) => {
    const group = scoped.filter((row) => row.product_category === name)
    return { name, revenue: group.reduce((sum, row) => sum + row.revenue, 0), count: group.length }
  }).sort((a, b) => b.revenue - a.revenue)
  const months = [...new Set(rows.map((row) => row.month))].sort()
  const byMonth = months.map((name) => {
    const group = monthScope.filter((row) => row.month === name)
    return { name, revenue: group.reduce((sum, row) => sum + row.revenue, 0), count: group.length }
  })
  const maxCategory = Math.max(...byCategory.map((item) => item.revenue), 1)
  const maxMonth = Math.max(...byMonth.map((item) => item.revenue), 1)
  const chosen = picked === null ? undefined : filtered[picked]

  return (
    <>
      <header className="top">
        <div>
          <p className="eyebrow">Synthetic order lines</p>
          <strong>E-Commerce Sales Analysis</strong>
        </div>
        <span>Click a category, a region, or a month. Revenue is quantity times price. There is no cost, so this is not profit.</span>
      </header>
      <main>
        <section className="kpis">
          <article><b>{money(revenue)}</b><span>Line revenue in view</span></article>
          <article><b>{filtered.length.toLocaleString()}</b><span>Order lines</span></article>
          <article><b>{money(perLine)}</b><span>Revenue per line</span></article>
          <article><b>{new Set(filtered.map((row) => row.customer_id)).size.toLocaleString()}</b><span>Customers in view</span></article>
        </section>
        <section className="grid">
          <div className="card">
            <h2>Revenue by category</h2>
            <div className="chips">
              {categories.map((name) => (
                <button key={name} className={category === name ? 'on' : ''} type="button" onClick={() => { setCategory(name); setPicked(null) }}>{name}</button>
              ))}
            </div>
            <div className="bars">
              {byCategory.map((item) => (
                <button key={item.name} className={category === item.name ? 'bar on' : 'bar'} type="button" onClick={() => { setCategory(category === item.name ? 'All' : item.name); setPicked(null) }}>
                  <span>{item.name}</span>
                  <span className="track"><span style={{ width: `${(item.revenue / maxCategory) * 100}%` }} /></span>
                  <b>{item.count ? money(item.revenue) : '—'}</b>
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <h2>Revenue by month</h2>
            <div className="chips">
              {regions.map((name) => (
                <button key={name} className={region === name ? 'on' : ''} type="button" onClick={() => { setRegion(name); setPicked(null) }}>{name}</button>
              ))}
            </div>
            <div className="bars">
              {byMonth.map((item) => (
                <button key={item.name} className={month === item.name ? 'bar on' : 'bar'} type="button" onClick={() => { setMonth(month === item.name ? 'All' : item.name); setPicked(null) }}>
                  <span>{monthName(item.name)}</span>
                  <span className="track"><span style={{ width: `${(item.revenue / maxMonth) * 100}%` }} /></span>
                  <b>{item.count ? money(item.revenue) : '—'}</b>
                </button>
              ))}
            </div>
            <p className="muted">$372.13 on the full file is revenue per line, not an average order value. Click a month to keep only that month.</p>
          </div>
        </section>
        <section className="card">
          <h2>Lines in this view</h2>
          <table>
            <thead><tr><th>Order</th><th>Date</th><th>Category</th><th>Qty</th><th>Price</th><th>Region</th><th>Line revenue</th></tr></thead>
            <tbody>
              {filtered.slice(0, 8).map((row, index) => (
                  <tr key={`${row.order_id}-${row.product_category}-${index}`} className={picked === index ? 'on' : ''} onClick={() => setPicked(picked === index ? null : index)}>
                    <td>{row.order_id}</td>
                    <td>{row.order_date}</td>
                    <td>{row.product_category}</td>
                    <td>{row.quantity}</td>
                    <td>{money(Number(row.unit_price))}</td>
                    <td>{row.region}</td>
                    <td>{money(row.revenue)}</td>
                  </tr>
              ))}
            </tbody>
          </table>
          <p className="muted">Showing {Math.min(8, filtered.length)} of {filtered.length.toLocaleString()}.</p>
          {chosen && <LineNote row={chosen} />}
        </section>
      </main>
    </>
  )
}

function LineNote({ row }: { row: Order }) {
  return (
    <p className="detail">
      Order {row.order_id} on {row.order_date}: {row.quantity} × {money(Number(row.unit_price))} in {row.product_category}, {row.region}. Line revenue {money(row.revenue)}.
    </p>
  )
}
