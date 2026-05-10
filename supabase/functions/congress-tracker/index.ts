import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const BILLS = [
  { congress_id: '119/hr/4661', bill_number: 'H.R. 4661', name: 'AMERICA DRIVES Act' },
  { congress_id: '119/hr/7390', bill_number: 'H.R. 7390', name: 'SELF DRIVE Act of 2026' },
]

const STATUS_MAP: Record<string, string> = {
  'Introduced in House':                    'Introduced',
  'Referred to Committee':                  'In Committee',
  'Committee Consideration and Mark-up':    'Markup',
  'Passed House':                           'Passed House',
  'Passed Senate':                          'Passed Senate',
  'Signed by President':                    'Signed',
  'Became Public Law':                      'Signed',
}

function mapStatus(actions: string[]): string {
  for (const action of actions.reverse()) {
    for (const [key, val] of Object.entries(STATUS_MAP)) {
      if (action.toLowerCase().includes(key.toLowerCase())) return val
    }
  }
  return 'Introduced'
}

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )
  const congressKey = Deno.env.get('CONGRESS_API_KEY')!
  const results: Record<string, unknown>[] = []

  for (const bill of BILLS) {
    try {
      const url = `https://api.congress.gov/v3/bill/${bill.congress_id}?api_key=${congressKey}&format=json`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Congress API ${res.status} for ${bill.bill_number}`)
      const json = await res.json()
      const data = json.bill

      // Extract latest action
      const latestAction = data?.latestAction
      const lastAction = latestAction?.text ?? null
      const lastActionDate = latestAction?.actionDate ?? null

      // Get all action texts for status mapping
      const actionsRes = await fetch(
        `https://api.congress.gov/v3/bill/${bill.congress_id}/actions?api_key=${congressKey}&format=json&limit=50`
      )
      let derivedStatus = 'Introduced'
      if (actionsRes.ok) {
        const actionsJson = await actionsRes.json()
        const actionTexts = (actionsJson.actions ?? []).map((a: {text: string}) => a.text)
        derivedStatus = mapStatus(actionTexts)
      }

      // Check for bill text
      const textRes = await fetch(
        `https://api.congress.gov/v3/bill/${bill.congress_id}/text?api_key=${congressKey}&format=json`
      )
      let hasText = false
      let textUrl: string | null = null
      if (textRes.ok) {
        const textJson = await textRes.json()
        const versions = textJson.textVersions ?? []
        if (versions.length > 0) {
          hasText = true
          const htm = versions[0]?.formats?.find((f: {type: string}) => f.type === 'Formatted Text')
          textUrl = htm?.url ?? null
        }
      }

      // Fetch existing bill record
      const { data: existing } = await supabase
        .from('bills')
        .select('id, status, av_language_found')
        .eq('bill_number', bill.bill_number)
        .single()

      const updatePayload = {
        status: derivedStatus,
        last_action: lastAction,
        last_action_date: lastActionDate,
        last_checked: new Date().toISOString(),
      }

      if (existing) {
        await supabase.from('bills').update(updatePayload).eq('id', existing.id)

        // Trigger AV scanner if text is newly available and not yet scanned
        if (hasText && !existing.av_language_found && textUrl) {
          const scanUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/av-language-scanner`
          fetch(scanUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
            },
            body: JSON.stringify({ bill_id: existing.id, bill_number: bill.bill_number, text_url: textUrl }),
          }).catch(console.error) // fire-and-forget
        }

        // Trigger milestone updater
        const milestoneUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/milestone-updater`
        fetch(milestoneUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          },
          body: JSON.stringify({ bill_number: bill.bill_number, status: derivedStatus, last_action: lastAction }),
        }).catch(console.error)
      }

      // Log
      await supabase.from('admin_logs').insert({
        action: 'congress_tracker_run',
        entity_type: 'bills',
        details: {
          bill: bill.bill_number,
          status: derivedStatus,
          has_text: hasText,
          last_action: lastAction,
        },
        triggered_by: 'cron',
      })

      results.push({ bill: bill.bill_number, status: derivedStatus, hasText })
    } catch (err) {
      console.error(err)
      await supabase.from('admin_logs').insert({
        action: 'congress_tracker_error',
        entity_type: 'bills',
        details: { bill: bill.bill_number, error: String(err) },
        triggered_by: 'cron',
      })
      results.push({ bill: bill.bill_number, error: String(err) })
    }
  }

  return new Response(JSON.stringify({ ok: true, results }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
