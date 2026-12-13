import { useMemo, useState } from 'react'
import raw from '../data/orders.csv?raw'
import { money, parseCsv, pct } from './csv.ts'
import { Grid, Heat, Kpis, Meters, Panel, Pills, Reading, Shell, type GridRow } from './desk.tsx'

type Order = {
  id: string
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

const rows: Order[] = parseCsv(raw).map((row, index) => ({
  id: String(index),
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
const categories = ['Electronics', 'Sports', 'Home', 'Fashion', 'Beauty']
const regions = ['East', 'South', 'North', 'West']
const months = [...new Set(rows.map((row) => row.month))].sort()
const totalRevenue = rows.reduce((sum, row) => sum + row.revenue, 0)
const basePerLine = totalRevenue / rows.length

function monthName(key: string) {
  const [year, month] = key.split('-')
  return new Date(Number(year), Number(month) - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' })
}
function shortMoney(value: number) {
  return Math.abs(value) >= 1000 ? `$${(value / 1000).toFixed(1)}k` : money(value)
}
function sum(group: Order[]) {
  return group.reduce((total, row) => total + row.revenue, 0)
}

export default function App() {
  const [category, setCategory] = useState('All')
  const [region, setRegion] = useState('All')
  const [month, setMonth] = useState('All')
  const [customer, setCustomer] = useState('All')
  const [picked, setPicked] = useState('')
  const [pin, setPin] = useState<{ name: string; perLine: number; revenue: number } | null>(null)

  const pass = (row: Order, skip: string) => (
    (skip === 'category' || category === 'All' || row.product_category === category) &&
    (skip === 'region' || region === 'All' || row.region === region) &&
    (skip === 'month' || month === 'All' || row.month === month) &&
    (skip === 'customer' || customer === 'All' || row.customer_id === customer)
  )
  const filtered = useMemo(() => rows.filter((row) => pass(row, '')), [category, customer, month, region])
  const revenue = sum(filtered)
  const perLine = revenue / Math.max(filtered.length, 1)
  const monthRows = rows.filter((row) => pass(row, 'month'))
  const customerRows = rows.filter((row) => pass(row, 'customer'))
  const matrix = rows.filter((row) => (month === 'All' || row.month === month) && (customer === 'All' || row.customer_id === customer))
  const byMonth = months.map((name) => {
    const group = monthRows.filter((row) => row.month === name)
    return { id: name, label: monthName(name), value: sum(group), text: sum(group) ? money(sum(group)) : '—' }
  })
  const customerTotals = [...new Set(customerRows.map((row) => row.customer_id))].map((id) => {
    const group = customerRows.filter((row) => row.customer_id === id)
    return { id, label: `Customer ${id}`, value: sum(group), text: money(sum(group)) }
  }).sort((a, b) => b.value - a.value).slice(0, 6)
  const maxCell = Math.max(...categories.flatMap((rowName) => regions.map((colName) => sum(matrix.filter((row) => row.product_category === rowName && row.region === colName)))), 1)
  const cells = categories.flatMap((rowName) => regions.map((colName) => {
    const group = matrix.filter((row) => row.product_category === rowName && row.region === colName)
    const cellRevenue = sum(group)
    return { row: rowName, col: colName, text: group.length ? shortMoney(cellRevenue) : '—', title: `${money(cellRevenue)} across ${group.length} lines`, level: cellRevenue / maxCell, count: group.length }
  }))
  const peak = byMonth.slice().sort((a, b) => b.value - a.value)[0]
  const lineGap = perLine - basePerLine
  const lineHint = Math.abs(lineGap) < 0.005 ? 'same as the full file' : `${money(Math.abs(lineGap))} ${lineGap > 0 ? 'above' : 'below'} the full file`
  const gridRows: GridRow[] = filtered.map((row) => ({
    id: row.id,
    cells: {
      order: row.order_id,
      date: row.order_date,
      category: row.product_category,
      qty: row.quantity,
      price: Number(row.unit_price).toFixed(2),
      region: row.region,
      revenue: row.revenue.toFixed(2),
    },
    detail: `Order ${row.order_id} on ${row.order_date}: ${row.quantity} × ${money(Number(row.unit_price))} in ${row.product_category}, ${row.region}. Line revenue ${money(row.revenue)}. This file has no cost, so this is not profit.`,
  }))
  const pills = [
    category !== 'All' ? { label: category, clear: () => setCategory('All') } : null,
    region !== 'All' ? { label: region, clear: () => setRegion('All') } : null,
    month !== 'All' ? { label: monthName(month), clear: () => setMonth('All') } : null,
    customer !== 'All' ? { label: `Customer ${customer}`, clear: () => setCustomer('All') } : null,
  ].filter((item) => item !== null)
  const reading = filtered.length
    ? `This view is ${money(revenue)} of line revenue, ${pct(revenue / totalRevenue)} of the full file (${money(totalRevenue)}). Revenue per line is ${money(perLine)}, ${lineHint}. ${peak ? `${peak.label} is the strongest month still in play, at ${peak.text}.` : ''} ${pin ? `Pinned slice “${pin.name}” was ${money(pin.perLine)} per line on ${money(pin.revenue)}.` : ''} Revenue per line is not an average order value.`
    : 'No lines match these filters. Clear a pill or reset the view.'

  function reset() {
    setCategory('All'); setRegion('All'); setMonth('All'); setCustomer('All'); setPicked('')
  }

  return (
    <Shell
      mark="Analyst console"
      title="E-Commerce Sales Analysis"
      lede="Click a category-region cell, a month, or a customer. Revenue is quantity times price."
      facts={['855 synthetic order lines', `${money(totalRevenue)} line revenue`, 'Electronics is the largest category']}
      caution="There is no cost column, so nothing here is profit. The full-file revenue per line is $372.13, and that figure is not an average order value."
      pinText={pin ? `Pinned: ${pin.name} · ${money(pin.perLine)} per line` : null}
      pinLabel={pin ? 'Clear pin' : 'Pin this slice'}
      onPin={() => setPin(pin ? null : { name: pills.map((item) => item.label).join(', ') || 'Full file', perLine, revenue })}
      onReset={reset}
      powerBi="https://github.com/CHITRANGrai/E-Commerce-Sales-Analysis/tree/main/powerbi"
    >
      <Pills items={pills} />
      <Kpis items={[
        { label: 'Line revenue', value: money(revenue), hint: `${pct(revenue / totalRevenue)} of the file` },
        { label: 'Order lines', value: filtered.length.toLocaleString(), hint: `${new Set(filtered.map((row) => row.customer_id)).size.toLocaleString()} customers` },
        { label: 'Revenue per line', value: money(perLine), hint: lineHint },
        { label: 'Full-file revenue', value: shortMoney(totalRevenue), hint: money(totalRevenue) },
      ]} />
      <div className="layout">
        <Panel title="Category × region" hint="Darker cells are more line revenue. The number under the amount is how many lines sit in that cell. Hover for the exact figure." wide>
          <Heat rowLabels={categories} colLabels={regions} cells={cells} active={category !== 'All' && region !== 'All' ? `${category}|${region}` : ''} head="110px" onPick={(rowName, colName) => {
            if (category === rowName && region === colName) { setCategory('All'); setRegion('All') } else { setCategory(rowName); setRegion(colName) }
            setPicked('')
          }} />
        </Panel>
        <Panel title="Month" hint="Click a month to keep it. The other filters stay.">
          <Meters items={byMonth} active={month} onPick={(id) => { setMonth(id); setPicked('') }} />
        </Panel>
        <Panel title="Largest customers in this view" hint="Ranked by line revenue, not by lifetime value. Click one to keep only that customer.">
          <Meters items={customerTotals} active={customer} onPick={(id) => { setCustomer(id); setPicked('') }} />
        </Panel>
        <Panel title="Lines in this view" wide>
          <Grid
            key={pills.map((item) => item.label).join('|') || 'all'}
            columns={[{ key: 'order', label: 'Order' }, { key: 'date', label: 'Date' }, { key: 'category', label: 'Category' }, { key: 'qty', label: 'Qty' }, { key: 'price', label: 'Price' }, { key: 'region', label: 'Region' }, { key: 'revenue', label: 'Line revenue' }]}
            rows={gridRows}
            picked={picked}
            onPick={setPicked}
          />
        </Panel>
      </div>
      <Reading text={reading} />
    </Shell>
  )
}
