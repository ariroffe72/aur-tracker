import { STANCE_CONFIG } from '../lib/utils'

function PersonCard({ person, loading }) {
  if (loading) {
    return (
      <div className="border border-zinc-800 rounded-xl p-4 animate-pulse flex gap-3">
        <div className="w-10 h-10 rounded-full bg-zinc-800 shrink-0" />
        <div className="flex-1">
          <div className="h-4 bg-zinc-800 rounded w-32 mb-2" />
          <div className="h-3 bg-zinc-800 rounded w-48 mb-2" />
          <div className="h-3 bg-zinc-800 rounded w-full" />
        </div>
      </div>
    )
  }

  const stance = STANCE_CONFIG[person.stance] ?? STANCE_CONFIG.neutral

  return (
    <div className="border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-colors animate-fade-in">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-mono font-semibold shrink-0 ring-2 ${stance.ring} ${stance.bg} ${stance.color}`}>
          {person.avatar_initials || person.name.slice(0, 2).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="text-white font-semibold text-sm leading-tight">{person.name}</div>
              <div className="text-zinc-500 text-xs mt-0.5">{person.role}</div>
              <div className="text-zinc-600 text-xs">{person.organization}</div>
            </div>
            <span className={`text-xs font-mono px-2 py-0.5 rounded border ${stance.bg} ${stance.color} ${stance.border} shrink-0`}>
              {stance.label}
            </span>
          </div>

          {person.notes && (
            <p className="text-zinc-400 text-xs mt-2 leading-relaxed">{person.notes}</p>
          )}

          {person.twitter_handle && (
            <a
              href={`https://twitter.com/${person.twitter_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs font-mono text-zinc-600 hover:text-[#EF9F27] transition-colors"
            >
              <span>@{person.twitter_handle}</span>
              <span>↗</span>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default function KeyPeople({ people, loading }) {
  const placeholders = loading ? Array.from({ length: 4 }, (_, i) => ({ id: String(i) })) : people

  return (
    <section>
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="font-mono text-[#EF9F27]">03</span>
        Key People
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {placeholders.map((p) => (
          <PersonCard key={p.id} person={p} loading={loading} />
        ))}
      </div>
    </section>
  )
}
