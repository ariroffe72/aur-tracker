import { timeAgo } from '../lib/utils'

const TAG_COLORS = {
  'AUR stock':           'bg-[#EF9F27]/10 text-[#EF9F27] border-[#EF9F27]/20',
  'legislation':         'bg-blue-900/30 text-blue-400 border-blue-800/30',
  'autonomous trucks':   'bg-purple-900/30 text-purple-400 border-purple-800/30',
  'Aurora Innovation':   'bg-amber-900/30 text-amber-400 border-amber-800/30',
}

function TagPill({ tag }) {
  const cls = TAG_COLORS[tag] ?? 'bg-zinc-800 text-zinc-500 border-zinc-700'
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-mono border ${cls}`}>
      {tag}
    </span>
  )
}

function NewsItem({ item, loading }) {
  if (loading) {
    return (
      <div className="border-b border-zinc-800/50 py-3 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
        <div className="h-3 bg-zinc-800 rounded w-full mb-1" />
        <div className="h-3 bg-zinc-800 rounded w-1/2" />
      </div>
    )
  }

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`block border-b border-zinc-800/50 py-3 hover:bg-zinc-900/30 transition-colors rounded px-2 -mx-2 group ${item.is_featured ? 'border-l-2 border-l-[#EF9F27]/60 pl-3' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {item.is_featured && (
              <span className="text-xs font-mono text-[#EF9F27] uppercase tracking-wider">Featured</span>
            )}
            {item.ai_relevance_score && (
              <span className="text-xs font-mono text-zinc-600">Score: {item.ai_relevance_score}/10</span>
            )}
          </div>
          <p className="text-sm text-white font-medium leading-snug group-hover:text-[#EF9F27] transition-colors">
            {item.headline}
          </p>
          {item.summary && (
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed line-clamp-2">{item.summary}</p>
          )}
          <div className="flex items-center gap-2 flex-wrap mt-1.5">
            {item.tags?.map((tag) => <TagPill key={tag} tag={tag} />)}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs text-zinc-600 font-mono">{item.source}</div>
          <div className="text-xs text-zinc-700 font-mono">{timeAgo(item.published_at)}</div>
        </div>
      </div>
    </a>
  )
}

export default function NewsFeed({ news, loading }) {
  const placeholders = loading ? Array.from({ length: 5 }, (_, i) => ({ id: String(i) })) : news

  return (
    <section>
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="font-mono text-[#EF9F27]">04</span>
        News Feed
        {!loading && news.length > 0 && (
          <span className="text-xs font-mono text-zinc-600">{news.length} items</span>
        )}
      </h2>

      {!loading && news.length === 0 ? (
        <div className="border border-zinc-800 rounded-xl p-8 text-center">
          <p className="text-zinc-600 font-mono text-sm">No news items yet. Pipeline runs every 6 hours.</p>
        </div>
      ) : (
        <div className="border border-zinc-800 rounded-xl px-4 divide-y divide-zinc-800/0">
          {placeholders.map((item) => (
            <NewsItem key={item.id} item={item} loading={loading} />
          ))}
        </div>
      )}
    </section>
  )
}
