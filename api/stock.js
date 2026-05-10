// Vercel serverless function — proxies Yahoo Finance to avoid CORS
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  const ticker = req.query.ticker || 'AUR'
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AUR-Tracker/1.0)',
        'Accept': 'application/json',
      },
    })
    if (!response.ok) {
      return res.status(response.status).json({ error: `Yahoo Finance returned ${response.status}` })
    }
    const data = await response.json()
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=30')
    res.status(200).json(data)
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
}
