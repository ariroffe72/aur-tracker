import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const DOT_NUMBER = '3441156'
const CARRIER_NAME = 'Aurora Operations Inc.'

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )
  const fmcsaKey = Deno.env.get('FMCSA_API_KEY')!

  try {
    // FMCSA Query Central API
    const url = `https://mobile.fmcsa.dot.gov/qc/services/carriers/${DOT_NUMBER}?webKey=${fmcsaKey}`
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
    })

    if (!res.ok) throw new Error(`FMCSA API returned ${res.status}`)
    const json = await res.json()
    const carrier = json?.content?.carrier

    if (!carrier) throw new Error('No carrier data in FMCSA response')

    const totalPowerUnits = Number(carrier.totalPowerUnits ?? 0)
    const totalDrivers    = Number(carrier.totalDrivers ?? 0)
    const operatingStatus = carrier.operatingStatus?.operatingStatusDesc ?? carrier.operatingStatus ?? 'UNKNOWN'
    const legalName       = carrier.legalName ?? CARRIER_NAME
    const today           = new Date().toISOString().split('T')[0]

    // Upsert today's snapshot
    const { error } = await supabase
      .from('fmcsa_snapshots')
      .upsert({
        snapshot_date:     today,
        total_power_units: totalPowerUnits,
        total_drivers:     totalDrivers,
        operating_status:  operatingStatus,
        carrier_name:      legalName,
        dot_number:        DOT_NUMBER,
        raw_data:          carrier,
      }, { onConflict: 'snapshot_date' })

    if (error) throw error

    // Auto-update the fleet milestone if 200+ trucks reached
    if (totalPowerUnits >= 200) {
      const { data: milestone } = await supabase
        .from('milestones')
        .select('id, status')
        .ilike('title', '%200%Truck%')
        .single()

      if (milestone && milestone.status !== 'complete') {
        await supabase.from('milestones').update({
          status: 'complete',
          completed_date: today,
        }).eq('id', milestone.id)
      }
    }

    // Log the run
    await supabase.from('admin_logs').insert({
      action: 'fmcsa_tracker_run',
      entity_type: 'fmcsa_snapshots',
      details: {
        dot_number:         DOT_NUMBER,
        snapshot_date:      today,
        total_power_units:  totalPowerUnits,
        total_drivers:      totalDrivers,
        operating_status:   operatingStatus,
      },
      triggered_by: 'cron',
    })

    return new Response(
      JSON.stringify({ ok: true, snapshot_date: today, total_power_units: totalPowerUnits, total_drivers: totalDrivers }),
      { headers: { 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    await supabase.from('admin_logs').insert({
      action: 'fmcsa_tracker_error',
      entity_type: 'fmcsa_snapshots',
      details: { dot_number: DOT_NUMBER, error: String(err) },
      triggered_by: 'cron',
    })
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
})
