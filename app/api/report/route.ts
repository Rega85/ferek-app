import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const REASONS = ['scam', 'fake_payment_link', 'counterfeit', 'illegal', 'offensive', 'spam', 'other'] as const

/**
 * Nahlášení inzerátu, uživatele nebo zprávy (DSA: mechanismus oznámení).
 * Formulář posílá: reason, note, listing_id | reported_user_id | message_id, back.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData()
  const origin = new URL(request.url).origin
  const backRaw = String(form.get('back') ?? '/')
  const back = backRaw.startsWith('/') && !backRaw.startsWith('//') ? backRaw : '/'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(`${origin}/auth/login?next=${encodeURIComponent(back)}`, 303)

  const reason = String(form.get('reason') ?? '')
  if (!REASONS.includes(reason as (typeof REASONS)[number])) {
    return NextResponse.redirect(`${origin}${back}`, 303)
  }
  const pick = (k: string) => {
    const v = String(form.get(k) ?? '').trim()
    return /^[0-9a-f-]{36}$/i.test(v) ? v : null
  }

  const { error } = await supabase.from('reports').insert({
    reporter_id: user.id,
    reason,
    note: String(form.get('note') ?? '').trim().slice(0, 2000) || null,
    listing_id: pick('listing_id'),
    reported_user_id: pick('reported_user_id'),
    message_id: pick('message_id'),
  })
  if (error) console.error('Nahlášení selhalo', error)

  const sep = back.includes('?') ? '&' : '?'
  return NextResponse.redirect(`${origin}${back}${sep}nahlaseno=${error ? '0' : '1'}`, 303)
}
