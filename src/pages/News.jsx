import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import NewsFeed from '../components/NewsFeed'

export default function News() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('news_items').select('*')
      .order('published_at', { ascending: false })
      .limit(50)
      .then(({ data }) => { setNews(data ?? []); setLoading(false) })
  }, [])

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">News Feed</h1>
        <p className="text-zinc-500 text-sm max-w-2xl">
          AI-filtered and scored news from FreightWaves, Reuters, and autonomous vehicle publications.
          Featured items (score 8+) are highlighted. Updates every 6 hours.
        </p>
      </div>
      <NewsFeed news={news} loading={loading} />
    </main>
  )
}
