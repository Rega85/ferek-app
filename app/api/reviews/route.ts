import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

/**
 * Hodnocení po prodeji (Aukro styl). Kdo smí hodnotit, hlídá databáze (RLS):
 * jen kupující a prodávající prodaného inzerátu, každý jednou.
 * action=review: listing_id, rating, body
 * action=reply:  review_id, reply   (hodnocený může jednou odpovědět)
 */
export async function POST(request: NextRequest) {
  const form = await request.formData()
  const origin = new URL(request.url).origin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(`${origin}/auth/login`, 303)

  const action = String(form.get('action') ?? 'review')

  if (action === 'reply') {
    const reviewId = String(form.get('review_id') ?? '')
    const reply = String(form.get('reply') ?? '').trim().slice(0, 1000)
    if (reply) await supabase.from('reviews').update({ reply }).eq('id', reviewId).eq('target_id', user.id)
    return NextResponse.redirect(`${origin}/uzivatel/${user.id}`, 303)
  }

  const listingId = String(form.get('listing_id') ?? '')
  const rating = String(form.get('rating') ?? '')
  if (!['positive', 'neutral', 'negative'].includes(rating)) {
    return NextResponse.redirect(`${origin}/hodnoceni/${listingId}?chyba=1`, 303)
  }

  const { data: listing } = await supabase
    .from('listings')
    .select('id, user_id, buyer_id, buyer_confirmed_at, status')
    .eq('id', listingId)
    .single()
  if (!listing || listing.status !== 'sold' || !listing.buyer_id || !listing.buyer_confirmed_at) {
    return NextResponse.redirect(`${origin}/hodnoceni/${listingId}?chyba=1`, 303)
  }

  const asSeller = listing.user_id === user.id
  const asBuyer = listing.buyer_id === user.id
  if (!asSeller && !asBuyer) return NextResponse.redirect(`${origin}/listing/${listingId}`, 303)

  const { error } = await supabase.from('reviews').insert({
    listing_id: listingId,
    author_id: user.id,
    target_id: asSeller ? listing.buyer_id : listing.user_id,
    author_role: asSeller ? 'seller' : 'buyer',
    rating,
    body: String(form.get('body') ?? '').trim().slice(0, 1000) || null,
  })
  if (error) {
    console.error('Hodnocení se nepodařilo uložit', error)
    return NextResponse.redirect(`${origin}/hodnoceni/${listingId}?chyba=1`, 303)
  }
  return NextResponse.redirect(`${origin}/uzivatel/${asSeller ? listing.buyer_id : listing.user_id}`, 303)
}
