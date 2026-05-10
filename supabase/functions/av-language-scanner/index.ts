import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk@0.27.0'

const SYSTEM_PROMPT = `You are a congressional bill analyst specializing in autonomous vehicle (AV) legislation.
Analyze bill text and identify provisions relevant to autonomous trucking, driverless vehicles, and Aurora Innovation's commercial interests.
Always respond with valid JSON only — no markdown, no explanation outside the JSON.`

const USER_PROMPT = (text: string) => `Analyze this congressional bill text and return ONLY valid JSON:
{
  "av_language_found": boolean,
  "summary": "2-3 sentence plain English summary of AV provisions (empty string if none)",
  "relevant_sections": ["section text snippets, max 3 items"],
  "federal_preemption": boolean,
  "fmcsa_directive": boolean,
  "cdl_exemption": boolean,
  "confidence": "high|medium|low"
}

Bill text:
${text.slice(0, 80000)}`

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )
  const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! })

  let body: { bill_id?: string; bill_number?: string; text_url?: string } = {}
  try { body = await req.json() } catch { /* no body */ }

  const { bill_id, bill_number, text_url } = body
  if (!bill_id || !text_url) {
    return new Response(JSON.stringify({ error: 'bill_id and text_url required' }), { status: 400 })
  }

  try {
    // Fetch bill text
    const textRes = await fetch(text_url)
    if (!textRes.ok) throw new Error(`Failed to fetch bill text: ${textRes.status}`)
    const billText = await textRes.text()

    // Call Claude
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: USER_PROMPT(billText) }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const parsed = JSON.parse(raw)

    // Update bills table
    await supabase.from('bills').update({
      av_language_found: parsed.av_language_found,
      av_language_summary: parsed.summary,
      av_language_confidence: parsed.confidence,
      av_relevant_sections: parsed.relevant_sections ?? [],
    }).eq('id', bill_id)

    // Auto-complete milestone if AV language found
    if (parsed.av_language_found) {
      const { data: milestone } = await supabase
        .from('milestones')
        .select('id, status')
        .ilike('title', '%AV Language Confirmed%')
        .single()

      if (milestone && milestone.status !== 'complete') {
        await supabase.from('milestones').update({
          status: 'complete',
          completed_date: new Date().toISOString().split('T')[0],
        }).eq('id', milestone.id)
      }
    }

    // Log
    await supabase.from('admin_logs').insert({
      action: 'av_language_scan_complete',
      entity_type: 'bills',
      entity_id: bill_id,
      details: {
        bill_number,
        av_found: parsed.av_language_found,
        confidence: parsed.confidence,
        federal_preemption: parsed.federal_preemption,
        fmcsa_directive: parsed.fmcsa_directive,
        cdl_exemption: parsed.cdl_exemption,
      },
      triggered_by: 'av-language-scanner',
    })

    return new Response(JSON.stringify({ ok: true, result: parsed }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    await supabase.from('admin_logs').insert({
      action: 'av_language_scan_error',
      entity_type: 'bills',
      entity_id: bill_id,
      details: { error: String(err), bill_number },
      triggered_by: 'av-language-scanner',
    })
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
})
