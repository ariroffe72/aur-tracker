import { formatDate } from '../lib/utils'

const CONFIDENCE_COLORS = {
  high:   'text-emerald-400 border-emerald-700/50 bg-emerald-950/40',
  medium: 'text-amber-400 border-amber-700/50 bg-amber-950/40',
  low:    'text-zinc-400 border-zinc-700 bg-zinc-800',
}

const STATUS_STEPS = ['Introduced', 'In Committee', 'Markup', 'Passed House', 'Passed Senate', 'Signed']

function StatusProgress({ status }) {
  const idx = STATUS_STEPS.findIndex(s => s.toLowerCase() === status?.toLowerCase())
  const current = idx >= 0 ? idx : 0
  return (
    <div className="flex items-center gap-0 mt-3">
      {STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center flex-1 last:flex-none">
          <div className={`flex flex-col items-center gap-0.5 ${i <= current ? 'opacity-100' : 'opacity-30'}`}>
            <div className={`w-2 h-2 rounded-full shrink-0 ${i < current ? 'bg-emerald-400' : i === current ? 'bg-[#EF9F27]' : 'bg-zinc-600'}`} />
          </div>
          {i < STATUS_STEPS.length - 1 && (
            <div className={`h-px flex-1 mx-0.5 ${i < current ? 'bg-emerald-800' : 'bg-zinc-800'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

function BillCard({ bill, loading }) {
  if (loading) {
    return (
      <div className="border border-zinc-800 rounded-xl p-5 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-24 mb-3" />
        <div className="h-5 bg-zinc-800 rounded w-48 mb-4" />
        <div className="h-8 bg-zinc-800 rounded mb-4" />
        <div className="h-3 bg-zinc-800 rounded w-full mb-2" />
        <div className="h-3 bg-zinc-800 rounded w-3/4" />
      </div>
    )
  }

  const avFound = bill.av_language_found
  const confCfg = bill.av_language_confidence
    ? CONFIDENCE_COLORS[bill.av_language_confidence]
    : CONFIDENCE_COLORS.low

  return (
    <div className="border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors flex flex-col gap-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
          <span className="font-mono text-sm text-[#EF9F27] font-semibold">{bill.bill_number}</span>
          <span className="font-mono text-xs text-zinc-500 uppercase tracking-wider">{bill.status}</span>
        </div>
        <h3 className="text-white font-semibold text-base leading-tight">{bill.name}</h3>
        <StatusProgress status={bill.status} />
      </div>

      {/* AV Language indicator */}
      <div className={`rounded-lg border p-3 text-center ${avFound ? 'border-emerald-700/50 bg-emerald-950/30' : 'border-zinc-700 bg-zinc-900'}`}>
        <div className={`font-mono font-bold text-sm tracking-wider ${avFound ? 'text-emerald-400' : 'text-zinc-500'}`}>
          {avFound ? '✓ AV LANGUAGE CONFIRMED' : '— AV LANGUAGE NOT YET DETECTED'}
        </div>
        {avFound && bill.av_language_confidence && (
          <div className={`inline-flex items-center gap-1 mt-1.5 text-xs font-mono px-2 py-0.5 rounded border ${confCfg}`}>
            Confidence: {bill.av_language_confidence.toUpperCase()}
          </div>
        )}
      </div>

      {/* AI Summary */}
      {avFound && bill.av_language_summary && (
        <div className="text-sm text-zinc-300 leading-relaxed border-l-2 border-[#EF9F27]/40 pl-3">
          {bill.av_language_summary}
        </div>
      )}

      {/* Relevant sections */}
      {avFound && bill.av_relevant_sections?.length > 0 && (
        <div className="space-y-1">
          <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Relevant Sections</div>
          {bill.av_relevant_sections.map((s, i) => (
            <div key={i} className="text-xs text-zinc-400 font-mono bg-zinc-900 border border-zinc-800 rounded p-2 leading-relaxed">
              {s}
            </div>
          ))}
        </div>
      )}

      {/* Last action */}
      <div className="text-xs text-zinc-500 space-y-0.5">
        {bill.last_action && <p><span className="text-zinc-600">Last action:</span> {bill.last_action}</p>}
        {bill.last_action_date && <p><span className="text-zinc-600">Date:</span> {formatDate(bill.last_action_date)}</p>}
        {bill.last_checked && <p><span className="text-zinc-600">Checked:</span> {formatDate(bill.last_checked)}</p>}
      </div>

      {/* Congress link */}
      {bill.congress_url && (
        <a
          href={bill.congress_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-zinc-500 hover:text-[#EF9F27] transition-colors flex items-center gap-1"
        >
          <span>View on Congress.gov</span>
          <span>↗</span>
        </a>
      )}
    </div>
  )
}

export default function BillStatusCards({ bills, loading }) {
  const placeholders = loading ? [{ id: '1' }, { id: '2' }] : bills

  return (
    <section>
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="font-mono text-[#EF9F27]">02</span>
        Bill Status
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {placeholders.map((bill) => (
          <BillCard key={bill.id} bill={bill} loading={loading} />
        ))}
      </div>
    </section>
  )
}
