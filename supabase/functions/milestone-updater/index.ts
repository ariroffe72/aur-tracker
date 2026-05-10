import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Maps Congress.gov action text fragments → milestone title fragments to complete
const ACTION_MILESTONE_MAP: Array<{ actionIncludes: string; milestoneIncludes: string }> = [
  { actionIncludes: 'committee consideration and mark-up', milestoneIncludes: 'House T&I' },
  { actionIncludes: 'markup',                              milestoneIncludes: 'House T&I' },
  { actionIncludes: 'ordered to be reported',             milestoneIncludes: 'House T&I' },
  { actionIncludes: 'received in the senate',             milestoneIncludes: 'Senate EPW' },
  { actionIncludes: 'senate committee',                   milestoneIncludes: 'Senate EPW' },
  { actionIncludes: 'conference',                         milestoneIncludes: 'Conference' },
  { actionIncludes: 'signed by president',                milestoneIncludes: 'Signed Into Law' },
  { actionIncludes: 'became public law',                  milestoneIncludes: 'Signed Into Law' },
]

// Maps derived bill status → milestone title fragment
const STATUS_MILESTONE_MAP: Array<{ status: string; milestoneIncludes: string }> = [
  { status: 'Markup',        milestoneIncludes: 'House T&I' },
  { status: 'Passed House',  milestoneIncludes: 'House T&I' },
  { status: 'Passed Senate', milestoneIncludes: 'Senate EPW' },
  { status: 'Signed',        milestoneIncludes: 'Signed Into Law' },
]

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  let body: { bill_number?: string; status?: string; last_action?: string } = {}
  try { body = await req.json() } catch { /* no body, run general check */ }

  const { status, last_action } = body
  const completed: string[] = []

  // Fetch all milestones
  const { data: milestones } = await supabase
    .from('milestones')
    .select('id, title, status')

  if (!milestones) return new Response(JSON.stringify({ ok: true, completed: [] }))

  const toComplete = new Set<string>()

  // Check action text
  if (last_action) {
    const actionLower = last_action.toLowerCase()
    for (const rule of ACTION_MILESTONE_MAP) {
      if (actionLower.includes(rule.actionIncludes.toLowerCase())) {
        const milestone = milestones.find(m =>
          m.title.toLowerCase().includes(rule.milestoneIncludes.toLowerCase()) &&
          m.status !== 'complete'
        )
        if (milestone) toComplete.add(milestone.id)
      }
    }
  }

  // Check derived status
  if (status) {
    for (const rule of STATUS_MILESTONE_MAP) {
      if (status === rule.status) {
        const milestone = milestones.find(m =>
          m.title.toLowerCase().includes(rule.milestoneIncludes.toLowerCase()) &&
          m.status !== 'complete'
        )
        if (milestone) toComplete.add(milestone.id)
      }
    }
  }

  // Apply completions
  for (const id of toComplete) {
    const milestone = milestones.find(m => m.id === id)!
    await supabase.from('milestones').update({
      status: 'complete',
      completed_date: new Date().toISOString().split('T')[0],
    }).eq('id', id)

    await supabase.from('admin_logs').insert({
      action: 'milestone_auto_completed',
      entity_type: 'milestones',
      entity_id: id,
      details: { title: milestone.title, triggered_by_status: status, triggered_by_action: last_action },
      triggered_by: 'milestone-updater',
    })
    completed.push(milestone.title)
  }

  return new Response(JSON.stringify({ ok: true, completed }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
