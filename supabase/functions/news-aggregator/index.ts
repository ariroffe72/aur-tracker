import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk@0.27.0'

const RSS_FEEDS = [
  { url: 'https://www.freightwaves.com/news/feed',                        source: 'FreightWaves' },
  { url: 'https://techcrunch.com/feed/',                                   source: 'TechCrunch' },
  { url: 'https://www.thedrive.com/feed',                                  source: 'The Drive' },
  { url: 'https://www.trucks.com/feed/',                                   source: 'Trucks.com' },
  { url: 'https://spectrum.ieee.org/feeds/topic/transportation.rss',       source: 'IEEE Spectrum' },
]

const KEYWORDS = [
  'autonomous truck', 'Aurora Innovation', 'SELF DRIVE Act',
  'AMERICA DRIVES Act', 'highway bill AV', 'driverless truck', 'AUR stock',
  'autonomous vehicle legislation', 'self-driving truck', 'AV preemption',
]

const TAG_MAP: [string, string][] = [
  ['aurora', 'Aurora Innovation'],
  ['AUR', 'AUR stock'],
  ['SELF DRIVE', 'legislation'],
  ['AMERICA DRIVES', 'legislation'],
  ['legislation', 'legislation'],
  ['congress', 'legislation'],
  ['truck', 'autonomous trucks'],
  ['autonomous', 'autonomous trucks'],
  ['driverless', 'autonomous trucks'],
  ['stock', 'AUR stock'],
]

function extractTags(text: string): string[] {
  const lower = text.toLowerCase()
  const tags = new Set<string>()
  for (const [kw, tag] of TAG_MAP) {
    if (lower.includes(kw.toLowerCase())) tags.add(tag)
  }
  return [...tags]
}

interface RssItem {
  title: string
  link: string
  pubDate: string
  description: string
}

function parseRss(xml: string): RssItem[] {
  const items: RssItem[] = []
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g)
  for (const match of itemMatches) {
    const block = match[1]
    const title = block.match(/<title[^>]*><!\[CDATA\[(.*?)\]\]><\/title>|<title[^>]*>(.*?)<\/title>/s)
    const link = block.match(/<link[^>]*>(.*?)<\/link>|<guid[^>]*>(https?:\/\/[^<]+)<\/guid>/s)
    const pubDate = block.match(/<pubDate[^>]*>(.*?)<\/pubDate>/s)
    const desc = block.match(/<description[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description[^>]*>([\s\S]*?)<\/description>/s)

    const titleText = (title?.[1] ?? title?.[2] ?? '').trim()
    const linkText = (link?.[1] ?? link?.[2] ?? '').trim()
    if (!titleText || !linkText) continue

    items.push({
      title: titleText,
      link: linkText,
      pubDate: (pubDate?.[1] ?? '').trim(),
      description: (desc?.[1] ?? desc?.[2] ?? '').trim().replace(/<[^>]+>/g, '').slice(0, 500),
    })
  }
  return items
}

function isRelevant(item: RssItem): boolean {
  const text = `${item.title} ${item.description}`.toLowerCase()
  return KEYWORDS.some(kw => text.includes(kw.toLowerCase()))
}

serve(async (_req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )
  const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY')! })

  let inserted = 0
  let skipped = 0
  const errors: string[] = []

  for (const feed of RSS_FEEDS) {
    try {
      const res = await fetch(feed.url, { headers: { 'User-Agent': 'AUR-Tracker/1.0' } })
      if (!res.ok) { errors.push(`${feed.source}: HTTP ${res.status}`); continue }
      const xml = await res.text()
      const items = parseRss(xml)
      const relevant = items.filter(isRelevant)

      for (const item of relevant.slice(0, 10)) { // max 10 per feed per run
        // Check for duplicate
        const { data: existing } = await supabase
          .from('news_items')
          .select('id')
          .eq('url', item.link)
          .maybeSingle()

        if (existing) { skipped++; continue }

        // Score with Claude
        let score = 5
        let summary = item.description.slice(0, 200)
        try {
          const msg = await anthropic.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 256,
            messages: [{
              role: 'user',
              content: `Rate the relevance of this article to Aurora Innovation (AUR) stock and autonomous trucking legislation on a scale of 1-10, and write a 1-sentence summary. Return only valid JSON: {"score": number, "summary": "string"}\n\nTitle: ${item.title}\n\nDescription: ${item.description}`,
            }],
          })
          const raw = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
          const parsed = JSON.parse(raw)
          score = Math.max(1, Math.min(10, Number(parsed.score) || 5))
          summary = parsed.summary || summary
        } catch { /* use defaults */ }

        const tags = extractTags(`${item.title} ${item.description}`)
        const pubDate = item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString()

        await supabase.from('news_items').insert({
          headline: item.title,
          source: feed.source,
          url: item.link,
          summary,
          published_at: pubDate,
          tags,
          is_featured: score >= 8,
          ai_relevance_score: score,
        })
        inserted++
      }
    } catch (err) {
      errors.push(`${feed.source}: ${String(err)}`)
    }
  }

  await supabase.from('admin_logs').insert({
    action: 'news_aggregator_run',
    entity_type: 'news_items',
    details: { inserted, skipped, errors },
    triggered_by: 'cron',
  })

  return new Response(JSON.stringify({ ok: true, inserted, skipped, errors }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
