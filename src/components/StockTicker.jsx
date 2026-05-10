import { useEffect, useState } from 'react'
import { fetchStockPrice } from '../lib/stock'

export default function StockTicker() {
  const [stock, setStock] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function load() {
      const data = await fetchStockPrice()
      if (alive) { setStock(data); setLoading(false) }
    }
    load()
    const id = setInterval(load, 60_000)
    return () => { alive = false; clearInterval(id) }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 font-mono text-sm animate-pulse">
        <span className="text-zinc-500">AUR</span>
        <span className="text-zinc-600">$--.--</span>
      </div>
    )
  }

  if (!stock) {
    return (
      <div className="flex items-center gap-2 font-mono text-sm">
        <span className="text-zinc-500">AUR</span>
        <span className="text-zinc-600 text-xs">unavailable</span>
      </div>
    )
  }

  const positive = stock.change >= 0
  const changeColor = positive ? 'text-emerald-400' : 'text-red-400'
  const arrow = positive ? '▲' : '▼'

  return (
    <div className="flex items-center gap-3 font-mono">
      <div className="flex items-center gap-1.5">
        <span className="text-[#EF9F27] font-semibold text-sm tracking-widest">AUR</span>
        <span className="text-white font-semibold text-lg">${stock.price.toFixed(2)}</span>
      </div>
      <div className={`flex items-center gap-1 text-sm ${changeColor}`}>
        <span>{arrow}</span>
        <span>{Math.abs(stock.change).toFixed(2)}</span>
        <span className="text-xs opacity-75">({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
      </div>
      {stock.marketState && stock.marketState !== 'REGULAR' && (
        <span className="text-xs text-zinc-500 uppercase tracking-wider">{stock.marketState}</span>
      )}
    </div>
  )
}
