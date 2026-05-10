import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { formatDate, STATUS_CONFIG } from '../lib/utils'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'aur-admin-2026'

function PasswordGate({ onAuth }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)

  function submit(e) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem('aur_admin_auth', '1')
      onAuth()
    } else {
      setErr(true)
      setPw('')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="font-mono text-[#EF9F27] text-xl font-bold mb-6 text-center">AUR Admin</div>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            value={pw}
            onChange={e => { setPw(e.target.value); setErr(false) }}
            placeholder="Password"
            autoFocus
            className={`w-full bg-zinc-900 border rounded-lg px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-[#EF9F27]/50 ${err ? 'border-red-700' : 'border-zinc-700'}`}
          />
          {err && <p className="text-red-400 text-xs font-mono">Incorrect password</p>}
          <button
            type="submit"
            className="w-full bg-[#EF9F27] hover:bg-[#EF9F27]/80 text-black font-mono font-semibold py-3 rounded-lg transition-colors"
          >
            Access Admin
          </button>
        </form>
      </div>
    </div>
  )
}

function SectionLabel({ children }) {
  return <h2 className="text-sm font-mono text-zinc-500 uppercase tracking-wider mb-3">{children}</h2>
}

function MilestoneRow({ milestone, onUpdate }) {
  const [status, setStatus] = useState(milestone.status)
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    await supabase.from('milestones').update({ status }).eq('id', milestone.id)
    await supabase.from('admin_logs').insert({
      action: 'milestone_status_updated',
      entity_type: 'milestones',
      entity_id: milestone.id,
      details: { from: milestone.status, to: status },
      triggered_by: 'admin',
    })
    onUpdate()
    setSaving(false)
  }

  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-zinc-800">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white truncate">{milestone.title}</p>
        {milestone.target_date && <p className="text-xs text-zinc-600 font-mono">{milestone.target_date}</p>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="bg-zinc-900 border border-zinc-700 text-white text-xs font-mono rounded px-2 py-1 focus:outline-none focus:border-[#EF9F27]/50"
        >
          {Object.keys(STATUS_CONFIG).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button
          onClick={save}
          disabled={saving || status === milestone.status}
          className="px-3 py-1 text-xs font-mono bg-[#EF9F27]/10 hover:bg-[#EF9F27]/20 text-[#EF9F27] border border-[#EF9F27]/30 rounded disabled:opacity-40 transition-colors"
        >
          {saving ? '...' : 'Save'}
        </button>
      </div>
    </div>
  )
}

function NewsForm({ onAdd }) {
  const [form, setForm] = useState({ headline: '', source: '', url: '', summary: '' })
  const [saving, setSaving] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!form.headline) return
    setSaving(true)
    await supabase.from('news_items').insert({
      ...form,
      published_at: new Date().toISOString(),
      tags: [],
      ai_relevance_score: 7,
    })
    setForm({ headline: '', source: '', url: '', summary: '' })
    onAdd()
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {[
        { key: 'headline', placeholder: 'Headline *', required: true },
        { key: 'source', placeholder: 'Source (e.g. FreightWaves)' },
        { key: 'url', placeholder: 'URL' },
        { key: 'summary', placeholder: 'Summary (1-2 sentences)' },
      ].map(({ key, placeholder, required }) => (
        <input
          key={key}
          type="text"
          required={required}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className="w-full bg-zinc-900 border border-zinc-700 text-white text-sm font-mono rounded px-3 py-2 focus:outline-none focus:border-[#EF9F27]/50"
        />
      ))}
      <button
        type="submit"
        disabled={saving}
        className="px-4 py-2 text-sm font-mono bg-[#EF9F27] hover:bg-[#EF9F27]/80 text-black font-semibold rounded disabled:opacity-50 transition-colors"
      >
        {saving ? 'Adding...' : 'Add News Item'}
      </button>
    </form>
  )
}

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('aur_admin_auth') === '1')
  const [milestones, setMilestones] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('milestones')

  async function load() {
    const [m, l] = await Promise.all([
      supabase.from('milestones').select('*').order('sort_order'),
      supabase.from('admin_logs').select('*').order('created_at', { ascending: false }).limit(50),
    ])
    setMilestones(m.data ?? [])
    setLogs(l.data ?? [])
    setLoading(false)
  }

  useEffect(() => { if (authed) load() }, [authed])

  if (!authed) return <PasswordGate onAuth={() => setAuthed(true)} />

  const TABS = ['milestones', 'news', 'logs']

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-mono text-xl font-bold text-[#EF9F27]">Admin Panel</h1>
        <button
          onClick={() => { sessionStorage.removeItem('aur_admin_auth'); setAuthed(false) }}
          className="text-xs font-mono text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          Sign out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-zinc-800">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-mono capitalize transition-colors border-b-2 -mb-px ${tab === t ? 'border-[#EF9F27] text-[#EF9F27]' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-zinc-600 font-mono text-sm animate-pulse">Loading...</div>
      ) : (
        <>
          {tab === 'milestones' && (
            <div>
              <SectionLabel>Milestone Status Overrides</SectionLabel>
              <div className="border border-zinc-800 rounded-xl p-4">
                {milestones.map(m => (
                  <MilestoneRow key={m.id} milestone={m} onUpdate={load} />
                ))}
              </div>
            </div>
          )}

          {tab === 'news' && (
            <div>
              <SectionLabel>Add News Item Manually</SectionLabel>
              <div className="border border-zinc-800 rounded-xl p-4">
                <NewsForm onAdd={load} />
              </div>
            </div>
          )}

          {tab === 'logs' && (
            <div>
              <SectionLabel>Admin Logs</SectionLabel>
              <div className="border border-zinc-800 rounded-xl overflow-hidden">
                {logs.length === 0 ? (
                  <div className="p-6 text-center text-zinc-600 font-mono text-sm">No logs yet.</div>
                ) : (
                  <div className="divide-y divide-zinc-800">
                    {logs.map(log => (
                      <div key={log.id} className="p-3 text-xs font-mono">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#EF9F27]">{log.action}</span>
                          <span className="text-zinc-600">{formatDate(log.created_at)}</span>
                        </div>
                        <div className="text-zinc-500 mt-0.5">
                          {log.entity_type && <span className="mr-2">{log.entity_type}</span>}
                          <span className="text-zinc-700">by {log.triggered_by}</span>
                        </div>
                        {log.details && Object.keys(log.details).length > 0 && (
                          <pre className="text-zinc-600 mt-1 text-xs overflow-x-auto">{JSON.stringify(log.details, null, 2)}</pre>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </main>
  )
}
