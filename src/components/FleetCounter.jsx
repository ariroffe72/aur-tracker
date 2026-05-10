import { useEffect, useRef } from 'react'

const FLEET_TARGET = 200
const DOT_NUMBER = '3441156'

function Sparkline({ snapshots }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || snapshots.length < 2) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const vals = snapshots.map(s => s.total_power_units)
    const min = Math.max(0, Math.min(...vals) - 2)
    const max = Math.max(...vals) + 2

    ctx.clearRect(0, 0, W, H)

    // Grid line at target
    if (FLEET_TARGET <= max && FLEET_TARGET >= min) {
      const ty = H - ((FLEET_TARGET - min) / (max - min)) * H
      ctx.setLineDash([2, 3])
      ctx.strokeStyle = 'rgba(239,159,39,0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, ty)
      ctx.lineTo(W, ty)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // Fill under line
    const gradient = ctx.createLinearGradient(0, 0, 0, H)
    gradient.addColorStop(0, 'rgba(239,159,39,0.25)')
    gradient.addColorStop(1, 'rgba(239,159,39,0.02)')

    ctx.beginPath()
    vals.forEach((v, i) => {
      const x = (i / (vals.length - 1)) * W
      const y = H - ((v - min) / (max - min)) * H
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.lineTo(W, H)
    ctx.lineTo(0, H)
    ctx.closePath()
    ctx.fillStyle = gradient
    ctx.fill()

    // Line
    ctx.beginPath()
    vals.forEach((v, i) => {
      const x = (i / (vals.length - 1)) * W
      const y = H - ((v - min) / (max - min)) * H
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.strokeStyle = '#EF9F27'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.stroke()

    // Dot at latest
    const lx = W
    const lv = vals[vals.length - 1]
    const ly = H - ((lv - min) / (max - min)) * H
    ctx.beginPath()
    ctx.arc(lx, ly, 3.5, 0, Math.PI * 2)
    ctx.fillStyle = '#EF9F27'
    ctx.fill()
  }, [snapshots])

  return <canvas ref={canvasRef} width={280} height={56} className="w-full h-14" />
}

function SkeletonFleet() {
  return (
    <div className="border border-zinc-800 rounded-xl p-6 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="h-3 bg-zinc-800 rounded w-32 mb-3" />
          <div className="h-12 bg-zinc-800 rounded w-24" />
        </div>
        <div className="h-16 bg-zinc-800 rounded w-40" />
      </div>
      <div className="h-2 bg-zinc-800 rounded-full mb-2" />
      <div className="h-3 bg-zinc-800 rounded w-48" />
    </div>
  )
}

export default function FleetCounter({ snapshots, loading }) {
  if (loading) return <SkeletonFleet />
  if (!snapshots || snapshots.length === 0) return null

  const latest   = snapshots[snapshots.length - 1]
  const prev     = snapshots.length >= 2 ? snapshots[snapshots.length - 2] : null
  const count    = latest.total_power_units ?? 0
  const drivers  = latest.total_drivers ?? 0
  const pct      = Math.min(100, Math.round((count / FLEET_TARGET) * 100))
  const delta    = prev ? count - prev.total_power_units : null
  const positive = delta !== null && delta > 0
  const negative = delta !== null && delta < 0

  return (
    <section>
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="font-mono text-[#EF9F27]">00</span>
        Fleet Size — Live FMCSA Data
      </h2>

      <div className="border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-5">

          {/* Big number */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Total Power Units</span>
              <span className="text-xs font-mono text-zinc-600">USDOT #{DOT_NUMBER}</span>
            </div>
            <div className="flex items-end gap-3">
              <span className="font-mono font-bold text-5xl text-white tabular-nums leading-none">{count}</span>
              {delta !== null && delta !== 0 && (
                <span className={`font-mono text-sm pb-1 ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {positive ? '▲' : '▼'} {Math.abs(delta)} vs prev
                </span>
              )}
              {delta === 0 && (
                <span className="font-mono text-sm pb-1 text-zinc-600">— no change</span>
              )}
            </div>
            {drivers > 0 && (
              <div className="text-xs font-mono text-zinc-600 mt-1">{drivers} drivers on record</div>
            )}
            <div className="flex items-center gap-1.5 mt-2">
              <div className={`w-1.5 h-1.5 rounded-full ${latest.operating_status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
              <span className="text-xs font-mono text-zinc-500">{latest.operating_status}</span>
              <span className="text-zinc-700 text-xs font-mono">· {latest.snapshot_date}</span>
            </div>
          </div>

          {/* Sparkline */}
          {snapshots.length >= 2 && (
            <div className="flex-1 min-w-0 max-w-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-600">30-day trend</span>
                <span className="text-xs font-mono text-[#EF9F27]/60">— {FLEET_TARGET} target</span>
              </div>
              <Sparkline snapshots={snapshots} />
            </div>
          )}
        </div>

        {/* Progress bar toward 200-truck target */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-mono text-zinc-500">Progress to {FLEET_TARGET}-truck commercialization target</span>
            <span className={`text-xs font-mono font-semibold ${pct >= 100 ? 'text-emerald-400' : 'text-[#EF9F27]'}`}>{pct}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: pct >= 100
                  ? '#34d399'
                  : `linear-gradient(90deg, #EF9F27, #f59e0b)`,
                boxShadow: pct > 0 ? '0 0 8px rgba(239,159,39,0.4)' : 'none',
              }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-zinc-700 font-mono">0</span>
            <span className="text-xs text-zinc-700 font-mono">{FLEET_TARGET} trucks = end of 2026 goal</span>
          </div>
        </div>
      </div>
    </section>
  )
}
