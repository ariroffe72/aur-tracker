import { STATUS_CONFIG } from '../lib/utils'

function SkeletonCard() {
  return (
    <div className="flex gap-4 animate-pulse">
      <div className="flex flex-col items-center">
        <div className="w-3 h-3 rounded-full bg-zinc-700 mt-1" />
        <div className="w-px flex-1 bg-zinc-800 mt-2" />
      </div>
      <div className="pb-6 flex-1">
        <div className="h-4 bg-zinc-800 rounded w-48 mb-2" />
        <div className="h-3 bg-zinc-800 rounded w-72 mb-1" />
        <div className="h-3 bg-zinc-800 rounded w-24" />
      </div>
    </div>
  )
}

function MilestoneCard({ milestone, isLast }) {
  const cfg = STATUS_CONFIG[milestone.status] ?? STATUS_CONFIG.pending

  return (
    <div className="flex gap-4 group animate-slide-up">
      {/* Timeline spine */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`w-3 h-3 rounded-full mt-1 ${cfg.dot} ${milestone.status === 'active' ? 'animate-pulse-amber ring-2 ring-offset-2 ring-offset-[#0A0A0B] ring-current' : ''}`} />
        {!isLast && <div className="w-px flex-1 bg-zinc-800 mt-2 min-h-[2rem]" />}
      </div>

      {/* Card */}
      <div className={`mb-4 flex-1 border rounded-lg p-4 ${cfg.border} ${cfg.bg} transition-all duration-200 group-hover:border-opacity-75`}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                {cfg.label}
              </span>
              {milestone.completed_date && (
                <span className="text-xs text-zinc-500 font-mono">
                  completed {new Date(milestone.completed_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
            </div>
            <h3 className="text-white font-semibold text-sm sm:text-base leading-snug">{milestone.title}</h3>
            {milestone.description && (
              <p className="text-zinc-400 text-sm mt-1 leading-relaxed">{milestone.description}</p>
            )}
          </div>
          {milestone.target_date && (
            <div className="text-right shrink-0">
              <div className="text-xs text-zinc-500 font-mono uppercase tracking-wider mb-0.5">Target</div>
              <div className={`text-sm font-mono ${cfg.color}`}>{milestone.target_date}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function LegislativeTimeline({ milestones, loading }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="font-mono text-[#EF9F27]">01</span>
          Legislative Timeline
        </h2>
        <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="hidden sm:flex items-center gap-1">
              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              <span>{cfg.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
          : milestones.map((m, i) => (
              <MilestoneCard key={m.id} milestone={m} isLast={i === milestones.length - 1} />
            ))}
      </div>
    </section>
  )
}
