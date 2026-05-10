export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.floor((now - then) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch(() => {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  })
}

export const STATUS_CONFIG = {
  pending:  { label: 'Pending',  color: 'text-zinc-400', bg: 'bg-zinc-800',  border: 'border-zinc-700', dot: 'bg-zinc-500' },
  active:   { label: 'Active',   color: 'text-amber-400', bg: 'bg-amber-950/40', border: 'border-amber-800/50', dot: 'bg-amber-400' },
  complete: { label: 'Complete', color: 'text-emerald-400', bg: 'bg-emerald-950/40', border: 'border-emerald-800/50', dot: 'bg-emerald-400' },
  warning:  { label: 'Warning',  color: 'text-red-400', bg: 'bg-red-950/40', border: 'border-red-800/50', dot: 'bg-red-400' },
  critical: { label: 'Critical', color: 'text-red-300', bg: 'bg-red-950/60', border: 'border-red-700', dot: 'bg-red-300' },
}

export const STANCE_CONFIG = {
  bull:    { label: 'Bull', color: 'text-emerald-400', bg: 'bg-emerald-900/50', border: 'border-emerald-700/50', ring: 'ring-emerald-600' },
  bear:    { label: 'Bear', color: 'text-red-400',     bg: 'bg-red-900/50',     border: 'border-red-700/50',     ring: 'ring-red-600' },
  neutral: { label: 'Neutral', color: 'text-zinc-400', bg: 'bg-zinc-800/50',   border: 'border-zinc-600/50',   ring: 'ring-zinc-600' },
}
