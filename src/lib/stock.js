const TICKER = 'AUR'

// In production (Vercel), use the /api/stock proxy to avoid CORS.
// In local dev, try direct Yahoo Finance first, then fall back.
async function fetchFromProxy() {
  const res = await fetch(`/api/stock?ticker=${TICKER}`)
  if (!res.ok) throw new Error(`Proxy ${res.status}`)
  return res.json()
}

async function fetchDirect() {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${TICKER}?interval=1d&range=1d`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Direct ${res.status}`)
  return res.json()
}

function parseYahooData(data) {
  const result = data?.chart?.result?.[0]
  const meta = result?.meta
  if (!meta) return null
  const prev = meta.previousClose ?? meta.chartPreviousClose ?? meta.regularMarketPrice
  const price = meta.regularMarketPrice
  return {
    price,
    previousClose: prev,
    change: price - prev,
    changePercent: ((price - prev) / prev) * 100,
    marketState: meta.marketState,
    ticker: TICKER,
  }
}

export async function fetchStockPrice() {
  // Try proxy first (works everywhere), fall back to direct
  try {
    const data = await fetchFromProxy()
    return parseYahooData(data)
  } catch {
    try {
      const data = await fetchDirect()
      return parseYahooData(data)
    } catch {
      return null
    }
  }
}
