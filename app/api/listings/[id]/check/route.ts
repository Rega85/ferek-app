import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkText } from '@/lib/safety'
import { geocodeCity } from '@/lib/geocode'

/**
 * Kontrola inzerátu po vložení nebo úpravě. Volá ji formulář prodejce.
 *
 * - Neklikni /scan nad názvem a popisem (telefony, účty, weby, ČOI)
 * - typické podvodné vzorce (platba předem, odkazy na „platební brány“)
 * - doplnění přibližných souřadnic pro mapu, pokud chybí
 *
 * Nahlášený údaj (risk 'high') = inzerát jde do stavu 'review' a čeká na člověka.
 * Výsledky zapisuje jen server (service role). Bez klíčů nic nerozbije.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const { data: listing } = await supabase
    .from('listings')
    .select('id, user_id, title, description, location_city, location_lat, location_lng, status')
    .eq('id', id)
    .single()
  if (!listing || listing.user_id !== user.id) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const admin = createAdminClient()
  const safety = await checkText(`${listing.title}\n${listing.description ?? ''}`)

  // Telefon v inzerátu je u bazaru normální, sám o sobě varování nedělá.
  const listingReasons = safety.reasons.filter((r) => r !== 'contact_shared' && r !== 'link')
  let verdict: 'safe' | 'warning' | 'danger' | null = null
  if (safety.risk === 'high') verdict = 'danger'
  else if (safety.risk === 'elevated' || listingReasons.length > 0) verdict = 'warning'
  else if (safety.neklikniChecked) verdict = 'safe'

  const update: Record<string, unknown> = {
    neklikni_verdict: verdict,
    neklikni_flags: listingReasons.length ? listingReasons : null,
    neklikni_checked_at: safety.neklikniChecked ? new Date().toISOString() : null,
  }
  if (verdict === 'danger' && listing.status === 'active') update.status = 'review'

  if (listing.location_lat == null && listing.location_city) {
    const coords = await geocodeCity(listing.location_city)
    if (coords) { update.location_lat = coords.lat; update.location_lng = coords.lng }
  }

  if (admin) {
    const { error } = await admin.from('listings').update(update).eq('id', id)
    if (error) console.error('Zápis kontroly inzerátu selhal', error)
  }

  return NextResponse.json({ verdict, review: update.status === 'review' })
}
