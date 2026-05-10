import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STANCE_CONFIG } from '../lib/utils'

function PersonCard({ person }) {
  const stance = STANCE_CONFIG[person.stance] ?? STANCE_CONFIG.neutral

  return (
    <div className="border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors flex flex-col gap-4">
      {/* Header */}
      <div className="flex gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-base font-mono font-bold shrink-0 ring-2 ${stance.ring} ${stance.bg} ${stance.color}`}>
          {person.avatar_initials || person.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-white font-semibold leading-tight">{person.name}</div>
              <div className="text-zinc-400 text-sm">{person.role}</div>
              <div className="text-zinc-600 text-xs mt-0.5">{person.organization}</div>
            </div>
            <span className={`text-xs font-mono px-2 py-1 rounded border shrink-0 ${stance.bg} ${stance.color} ${stance.border}`}>
              {stance.label}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {person.notes && (
        <p className="text-sm text-zinc-400 leading-relaxed border-l-2 border-zinc-700 pl-3">
          {person.notes}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-zinc-800/50">
        {person.twitter_handle ? (
          <a
            href={`https://twitter.com/${person.twitter_handle}`}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-mono text-zinc-500 hover:text-[#EF9F27] transition-colors"
          >
            <span>𝕏</span>
            <span>@{person.twitter_handle}</span>
          </a>
        ) : (
          <span className="text-xs text-zinc-700 font-mono">No Twitter/X</span>
        )}

        {/* Placeholder for future tweet integration */}
        <span className="text-xs font-mono text-zinc-700 border border-zinc-800 rounded px-2 py-0.5">
          Tweets coming soon
        </span>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="border border-zinc-800 rounded-xl p-5 animate-pulse">
      <div className="flex gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-zinc-800 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-zinc-800 rounded w-32" />
          <div className="h-3 bg-zinc-800 rounded w-48" />
        </div>
      </div>
      <div className="h-3 bg-zinc-800 rounded w-full mb-1" />
      <div className="h-3 bg-zinc-800 rounded w-3/4" />
    </div>
  )
}

const STANCE_ORDER = { bull: 0, neutral: 1, bear: 2 }

export default function People() {
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    supabase.from('people').select('*').order('sort_order').then(({ data }) => {
      setPeople(data ?? [])
      setLoading(false)
    })
  }, [])

  const filtered = people
    .filter(p => filter === 'all' || p.stance === filter)
    .sort((a, b) => (STANCE_ORDER[a.stance] ?? 1) - (STANCE_ORDER[b.stance] ?? 1))

  const counts = {
    all: people.length,
    bull: people.filter(p => p.stance === 'bull').length,
    bear: people.filter(p => p.stance === 'bear').length,
    neutral: people.filter(p => p.stance === 'neutral').length,
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Key People</h1>
        <p className="text-zinc-500 text-sm max-w-2xl">
          The legislators, executives, and lobbyists who will determine whether Aurora gets the federal framework it needs.
          Bull = favorable to AV legislation. Bear = opposing. Neutral = undeclared.
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 border-b border-zinc-800">
        {[
          { key: 'all', label: 'All' },
          { key: 'bull', label: '🟢 Bull' },
          { key: 'neutral', label: '⚫ Neutral' },
          { key: 'bear', label: '🔴 Bear' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 text-sm font-mono transition-colors border-b-2 -mb-px ${
              filter === key
                ? 'border-[#EF9F27] text-[#EF9F27]'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {label} <span className="text-xs opacity-60">({counts[key]})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.map(p => <PersonCard key={p.id} person={p} />)
        }
      </div>

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-zinc-600 font-mono text-sm">No people in this category yet.</div>
      )}
    </main>
  )
}
