import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import LegislativeTimeline from '../components/LegislativeTimeline'
import BillStatusCards from '../components/BillStatusCards'

export default function Legislation() {
  const [milestones, setMilestones] = useState([])
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [m, b] = await Promise.all([
        supabase.from('milestones').select('*')
          .in('category', ['legislative'])
          .order('sort_order'),
        supabase.from('bills').select('*').order('created_at'),
      ])
      setMilestones(m.data ?? [])
      setBills(b.data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-16">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Legislative Timeline</h1>
        <p className="text-zinc-500 text-sm max-w-2xl">
          Tracking the federal highway bill reauthorization — the primary vehicle for autonomous trucking legislation.
          Aurora needs federal preemption to scale beyond Texas without fighting 50 state regulators.
          Hard deadline: IIJA expires Sept 30, 2026.
        </p>
      </div>

      <LegislativeTimeline milestones={milestones} loading={loading} />

      <div className="border-t border-zinc-800/50" />

      <div>
        <h2 className="text-xl font-bold text-white mb-1">Bill Deep-Dive</h2>
        <p className="text-zinc-500 text-sm mb-6">
          AI-analyzed bill text. Claude scans for AV preemption language, FMCSA directives, and CDL exemption provisions every time new bill text is published.
        </p>
        <BillStatusCards bills={bills} loading={loading} />
      </div>
    </main>
  )
}
