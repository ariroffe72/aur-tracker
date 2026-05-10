import { useEffect, useState } from 'react'
import { fetchStockPrice } from '../lib/stock'

export default function StockHero() {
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

  const positive = stock && stock.change >= 0
  const changeColor = positive ? 'text-emerald-400' : 'text-red-400'
  const bgAccent = positive ? 'from-emerald-950/20' : 'from-red-950/10'

  return (
    <div className={`border border-zinc-800 rounded-xl p-6 bg-gradient-to-br ${bgAccent} to-transparent`}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono font-bold text-[#EF9F27] text-sm tracking-widest">NASDAQ: AUR</span>
            {stock?.marketState && stock.marketState !== 'REGULAR' && (
              <span className="text-xs font-mono text-zinc-500 border border-zinc-700 rounded px-1.5 py-0.5">{stock.marketState}</span>
            )}
          </div>
          {loading ? (
            <div className="h-14 w-36 bg-zinc-800 rounded animate-pulse" />
          ) : stock ? (
            <>
              <div className="font-mono font-bold text-5xl text-white tabular-nums leading-none">
                ${stock.price.toFixed(2)}
              </div>
              <div className={`flex items-center gap-2 mt-2 font-mono text-lg ${changeColor}`}>
                <span>{positive ? '▲' : '▼'}</span>
                <span>{Math.abs(stock.change).toFixed(2)}</span>
                <span className="text-base opacity-80">({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
              </div>
            </>
          ) : (
            <div className="text-zinc-500 font-mono">Price unavailable</div>
          )}
        </div>

        <div className="text-right text-xs font-mono text-zinc-600 space-y-1">
          {stock?.previousClose && (
            <div>Prev close <span className="text-zinc-400">${stock.previousClose.toFixed(2)}</span></div>
          )}
          <div className="text-zinc-700">Aurora Innovation Inc.</div>
          <div className="text-zinc-700">Autonomous trucking</div>
          <a
            href="https://finance.yahoo.com/quote/AUR"
            target="_blank" rel="noopener noreferrer"
            className="inline-block text-zinc-600 hover:text-[#EF9F27] transition-colors mt-1"
          >
            Yahoo Finance ↗
          </a>
        </div>
      </div>
    </div>
  )
}
