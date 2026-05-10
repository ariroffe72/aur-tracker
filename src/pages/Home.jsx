import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { timeAgo, formatDate, STATUS_CONFIG } from '../lib/utils'
import FleetCounter from '../components/FleetCounter'
import CommunityNotes from '../components/CommunityNotes'
import StockHero from '../components/StockHero'

// ─── Upcoming earnings call banner ───────────────────────────────────────────
function EarningsBanner({ milestone }) {
  if (!milestone) return null
  return (
    <div className="border border-[#EF9F27]/30 bg-[#EF9F27]/5 rounded-xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <span className="text-[#EF9F27] text-lg">📅</span>
        <div>
          <div className="text-xs font-mono text-[#EF9F27] uppercase tracking-wider mb-0.5">Upcoming</div>
          <div className="text-white font-semibold text-sm">{milestone.title}</div>
          {milestone.description && (
            <div className="text-zinc-500 text-xs mt-0.5 max-w-lg">{milestone.description}</div>
          )}
        </div>
      </div>
      {milestone.target_date && (
        <div className="font-mono text-[#EF9F27] font-semibold text-sm shrink-0">{milestone.target_date}</div>
      )}
    </div>
  )
}

// ─── Mini milestone strip (next 3 legislative) ───────────────────────────────
function MilestoneStrip({ milestones }) {
  const next = milestones
    .filter(m => m.category === 'legislative' && m.status !== 'complete')
    .slice(0, 3)

  if (!next.length) return null
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-mono text-zinc-500 uppercase tracking-wider">Next Legislative Steps</h2>
        <Link to="/legislation" className="text-xs font-mono text-zinc-600 hover:text-[#EF9F27] transition-colors">
          Full timeline →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {next.map((m, i) => {
          const cfg = STATUS_CONFIG[m.status] ?? STATUS_CONFIG.pending
          return (
            <div key={m.id} className={`border rounded-xl p-4 ${cfg.border} ${cfg.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${m.status === 'active' ? 'animate-pulse' : ''}`} />
                <span className={`text-xs font-mono uppercase tracking-wider ${cfg.color}`}>{cfg.label}</span>
              </div>
              <p className="text-white text-sm font-medium leading-snug">{m.title}</p>
              {m.target_date && (
                <p className={`text-xs font-mono mt-2 ${cfg.color}`}>{m.target_date}</p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ─── Bill status pills ────────────────────────────────────────────────────────
function BillPills({ bills }) {
  if (!bills.length) return null
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-mono text-zinc-500 uppercase tracking-wider">Key Bills</h2>
        <Link to="/legislation" className="text-xs font-mono text-zinc-600 hover:text-[#EF9F27] transition-colors">
          Full analysis →
        </Link>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        {bills.map(b => (
          <div key={b.id} className="flex-1 border border-zinc-800 rounded-xl px-4 py-3 flex items-center justify-between gap-4 hover:border-zinc-700 transition-colors">
            <div>
              <div className="font-mono text-[#EF9F27] text-sm font-semibold">{b.bill_number}</div>
              <div className="text-white text-sm">{b.name}</div>
              {b.last_action && (
                <div className="text-zinc-600 text-xs mt-1 line-clamp-1">{b.last_action}</div>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className={`text-xs font-mono px-2 py-1 rounded border ${b.av_language_found ? 'text-emerald-400 border-emerald-800 bg-emerald-950/30' : 'text-zinc-500 border-zinc-700 bg-zinc-900'}`}>
                {b.av_language_found ? '✓ AV Language' : 'No AV Language'}
              </div>
              <div className="text-xs font-mono text-zinc-600 mt-1">{b.status}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── Top news strip ───────────────────────────────────────────────────────────
function NewsStrip({ news }) {
  const top = news.filter(n => n.is_featured).slice(0, 3)
  if (!top.length) return null
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-mono text-zinc-500 uppercase tracking-wider">Featured News</h2>
        <Link to="/news" className="text-xs font-mono text-zinc-600 hover:text-[#EF9F27] transition-colors">
          All news →
        </Link>
      </div>
      <div className="space-y-2">
        {top.map(item => (
          <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"
            className="flex items-start gap-3 border border-zinc-800 rounded-xl px-4 py-3 hover:border-[#EF9F27]/30 hover:bg-zinc-900/30 transition-colors group">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium leading-snug group-hover:text-[#EF9F27] transition-colors line-clamp-1">{item.headline}</p>
              {item.summary && <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{item.summary}</p>}
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs font-mono text-zinc-600">{item.source}</div>
              <div className="text-xs font-mono text-zinc-700">{timeAgo(item.published_at)}</div>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [milestones, setMilestones] = useState([])
  const [bills, setBills] = useState([])
  const [news, setNews] = useState([])
  const [notes, setNotes] = useState([])
  const [snapshots, setSnapshots] = useState([])
  const [lastPipeline, setLastPipeline] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [m, b, n, cn, snaps, log] = await Promise.all([
        supabase.from('milestones').select('*').order('sort_order'),
        supabase.from('bills').select('*').order('created_at'),
        supabase.from('news_items').select('*').order('published_at', { ascending: false }).limit(20),
        supabase.from('community_notes').select('*').order('is_pinned', { ascending: false }).order('created_at', { ascending: false }),
        supabase.from('fmcsa_snapshots').select('snapshot_date,total_power_units,total_drivers,operating_status').order('snapshot_date').limit(30),
        supabase.from('admin_logs').select('created_at').order('created_at', { ascending: false }).limit(1),
      ])
      setMilestones(m.data ?? [])
      setBills(b.data ?? [])
      setNews(n.data ?? [])
      setNotes(cn.data ?? [])
      setSnapshots(snaps.data ?? [])
      if (log.data?.[0]) setLastPipeline(log.data[0].created_at)
      setLoading(false)
    }
    load()
  }, [])

  const earningsMilestone = milestones.find(m => m.category === 'earnings' && m.status !== 'complete')

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">

      {/* Stock hero */}
      <StockHero />

      {/* Earnings banner */}
      {!loading && earningsMilestone && <EarningsBanner milestone={earningsMilestone} />}

      {/* Fleet counter */}
      <FleetCounter snapshots={snapshots} loading={loading} />

      <div className="border-t border-zinc-800/50" />

      {/* Next milestones */}
      {!loading && <MilestoneStrip milestones={milestones} />}

      {/* Bill pills */}
      {!loading && <BillPills bills={bills} />}

      {/* News strip */}
      {!loading && <NewsStrip news={news} />}

      <div className="border-t border-zinc-800/50" />

      {/* Community notes */}
      <CommunityNotes notes={notes} loading={loading} />

      <footer className="border-t border-zinc-800 pt-6 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-zinc-700">
          <div className="space-y-0.5">
            <p>Fleet: FMCSA USDOT #3441156 · Legislative: Congress.gov API · News: AI-scored</p>
            {lastPipeline && <p>Last pipeline: {timeAgo(lastPipeline)}</p>}
          </div>
          <p>Not financial advice.</p>
        </div>
      </footer>
    </main>
  )
}
