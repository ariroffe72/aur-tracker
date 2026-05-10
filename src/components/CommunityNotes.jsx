import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { timeAgo } from '../lib/utils'

const STORAGE_KEY = 'aur_tracker_upvotes'

function getUpvoted() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveUpvote(id) {
  const upvoted = getUpvoted()
  if (!upvoted.includes(id)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...upvoted, id]))
  }
}

function NoteCard({ note, loading }) {
  const [upvotes, setUpvotes] = useState(note?.upvotes ?? 0)
  const [hasVoted, setHasVoted] = useState(false)
  const [voting, setVoting] = useState(false)

  useEffect(() => {
    if (note?.id) setHasVoted(getUpvoted().includes(note.id))
  }, [note?.id])

  if (loading) {
    return (
      <div className="border border-zinc-800 rounded-xl p-4 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
        <div className="h-3 bg-zinc-800 rounded w-full mb-1" />
        <div className="h-3 bg-zinc-800 rounded w-2/3" />
      </div>
    )
  }

  async function handleUpvote() {
    if (hasVoted || voting) return
    setVoting(true)
    const newCount = upvotes + 1
    setUpvotes(newCount)
    setHasVoted(true)
    saveUpvote(note.id)
    await supabase.from('community_notes').update({ upvotes: newCount }).eq('id', note.id)
    setVoting(false)
  }

  return (
    <div className={`border rounded-xl p-4 transition-colors ${note.is_pinned ? 'border-[#EF9F27]/30 bg-[#EF9F27]/5' : 'border-zinc-800'}`}>
      <div className="flex gap-3">
        {/* Upvote */}
        <button
          onClick={handleUpvote}
          disabled={hasVoted || voting}
          className={`flex flex-col items-center gap-0.5 shrink-0 transition-colors ${hasVoted ? 'text-[#EF9F27]' : 'text-zinc-600 hover:text-zinc-400'} disabled:cursor-default`}
          title={hasVoted ? 'Already upvoted' : 'Upvote'}
        >
          <span className="text-sm leading-none">▲</span>
          <span className="font-mono text-xs font-semibold">{upvotes}</span>
        </button>

        <div className="flex-1 min-w-0">
          {note.is_pinned && (
            <div className="flex items-center gap-1 mb-1">
              <span className="text-xs font-mono text-[#EF9F27] uppercase tracking-wider">📌 Pinned</span>
            </div>
          )}
          <p className="text-sm text-zinc-300 leading-relaxed">{note.content}</p>
          <div className="flex items-center gap-2 mt-2 text-xs font-mono text-zinc-600">
            <span>{note.author}</span>
            <span>·</span>
            <span>{timeAgo(note.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CommunityNotes({ notes, loading }) {
  const placeholders = loading ? Array.from({ length: 3 }, (_, i) => ({ id: String(i) })) : notes
  const pinned = notes?.filter(n => n.is_pinned) ?? []
  const rest = notes?.filter(n => !n.is_pinned) ?? []

  return (
    <section>
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="font-mono text-[#EF9F27]">05</span>
        Community Notes
      </h2>

      {loading ? (
        <div className="space-y-3">
          {placeholders.map(p => <NoteCard key={p.id} note={p} loading />)}
        </div>
      ) : (
        <div className="space-y-3">
          {pinned.map(n => <NoteCard key={n.id} note={n} />)}
          {rest.length > 0 && pinned.length > 0 && (
            <div className="border-t border-zinc-800 my-4" />
          )}
          {rest.map(n => <NoteCard key={n.id} note={n} />)}
        </div>
      )}
    </section>
  )
}
