'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import type { User } from '@supabase/supabase-js'
import AppNavbar from '@/components/AppNavbar'
import BottomNav from '@/components/BottomNav'

type Status = 'active' | 'sold' | 'paused' | 'review' | 'deleted'

type Listing = {
  id: string
  title: string
  price: number
  images: string[] | null
  status: Status
  buyer_id: string | null
  buyer_confirmed_at: string | null
  sold_at: string | null
  created_at: string
}

type Buyer = { buyer_id: string; name: string }

const statusLabel: Record<Status, string> = {
  active: 'Aktivní',
  sold: 'Prodáno',
  paused: 'Pozastaveno',
  review: 'Čeká na kontrolu',
  deleted: 'Odstraněno Férkem',
}

const statusClass: Record<Status, string> = {
  active: 'bg-green-100 text-green-800',
  sold: 'bg-blue-100 text-blue-800',
  paused: 'bg-gray-100 text-gray-700',
  review: 'bg-amber-100 text-amber-900',
  deleted: 'bg-red-100 text-red-800',
}

const price = (p: number) => (p === 0 ? 'Zdarma' : `${(p / 100).toLocaleString('cs-CZ')} Kč`)

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [listings, setListings] = useState<Listing[]>([])
  const [purchases, setPurchases] = useState<Listing[]>([])
  const [reviewed, setReviewed] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [sellingId, setSellingId] = useState<string | null>(null)
  const [buyers, setBuyers] = useState<Buyer[]>([])
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/auth/login?next=/profile'); return }
      const me = session.user
      setUser(me)
      const [{ data: mine }, { data: bought }, { data: myReviews }] = await Promise.all([
        supabase
          .from('listings')
          .select('id, title, price, images, status, buyer_id, buyer_confirmed_at, sold_at, created_at')
          .eq('user_id', me.id)
          .neq('status', 'deleted')
          .order('created_at', { ascending: false }),
        supabase
          .from('listings')
          .select('id, title, price, images, status, buyer_id, buyer_confirmed_at, sold_at, created_at')
          .eq('buyer_id', me.id)
          .eq('status', 'sold')
          .order('sold_at', { ascending: false }),
        supabase.from('reviews').select('listing_id').eq('author_id', me.id),
      ])
      setListings((mine ?? []) as Listing[])
      setPurchases((bought ?? []) as Listing[])
      setReviewed(new Set((myReviews ?? []).map((r: { listing_id: string }) => r.listing_id)))
      setLoading(false)
    }
    load()
  }, [supabase, router])

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/') }

  const updateListing = async (listingId: string, patch: Partial<Listing>) => {
    setUpdatingId(listingId)
    setError(null)
    const { error } = await supabase
      .from('listings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', listingId)
    if (error) setError(error.message)
    else setListings(prev => prev.map(l => (l.id === listingId ? { ...l, ...patch } : l)))
    setUpdatingId(null)
  }

  const startSale = async (listingId: string) => {
    setSellingId(listingId)
    const { data } = await supabase
      .from('conversations')
      .select('buyer_id, buyer:users!conversations_buyer_id_fkey(full_name)')
      .eq('listing_id', listingId)
    setBuyers(
      ((data ?? []) as unknown as Array<{ buyer_id: string; buyer: { full_name: string | null } | null }>).map(c => ({
        buyer_id: c.buyer_id,
        name: c.buyer?.full_name || 'Uživatel',
      }))
    )
  }

  const confirmPurchase = async (listingId: string) => {
    setUpdatingId(listingId)
    setError(null)
    const { error } = await supabase
      .from('listings')
      .update({ buyer_confirmed_at: new Date().toISOString() })
      .eq('id', listingId)
    if (error) setError(error.message)
    else setPurchases(prev => prev.map(l => (l.id === listingId ? { ...l, buyer_confirmed_at: new Date().toISOString() } : l)))
    setUpdatingId(null)
  }

  const confirmSale = async (listingId: string, buyerId: string | null) => {
    await updateListing(listingId, buyerId ? { status: 'sold', buyer_id: buyerId } : { status: 'sold' })
    setSellingId(null)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-300 border-t-black"></div>
    </div>
  )
  if (!user) return null

  const initials = user.user_metadata?.full_name
    ? user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : user.email?.[0].toUpperCase() || 'U'

  const current = listings.filter(l => l.status !== 'sold')
  const archive = listings.filter(l => l.status === 'sold')

  return (
    <>
      <AppNavbar />
      <main className="min-h-screen bg-gray-50 pt-20 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <section className="bg-white rounded-lg border border-gray-100 shadow-sm p-6 sm:p-8 mb-8">
            <div className="flex items-center gap-5 mb-6">
              <div className="w-16 h-16 bg-[#CCFF00] text-black rounded-full flex items-center justify-center font-black text-xl">{initials}</div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-black text-gray-900 truncate">{user.user_metadata?.full_name || 'Uživatel'}</h1>
                <p className="text-gray-500 text-sm truncate">{user.email}</p>
                <Link href={`/uzivatel/${user.id}`} className="text-sm font-bold text-gray-700 hover:underline">Veřejný profil a hodnocení</Link>
              </div>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 font-bold">Odhlásit se</button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gray-50 rounded-lg p-4"><p className="text-2xl font-black">{current.filter(l => l.status === 'active').length}</p><p className="text-xs text-gray-500">Aktivních</p></div>
              <div className="bg-gray-50 rounded-lg p-4"><p className="text-2xl font-black">{archive.length}</p><p className="text-xs text-gray-500">Prodaných</p></div>
              <div className="bg-gray-50 rounded-lg p-4"><p className="text-2xl font-black">{purchases.length}</p><p className="text-xs text-gray-500">Nákupů</p></div>
            </div>
          </section>

          {error ? <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p> : null}

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black">Moje inzeráty</h2>
              <p className="text-sm text-gray-500">Inzeráty se nemažou. Prodaný inzerát se přesune do archivu.</p>
            </div>
            <Link href="/listing/new" className="bg-black text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">Přidat</Link>
          </div>

          {current.length === 0 ? (
            <div className="bg-white rounded-lg border border-dashed border-gray-300 p-12 text-center mb-10">
              <h3 className="text-lg font-black text-gray-900 mb-1">Žádné aktivní inzeráty</h3>
              <p className="text-gray-500 text-sm mb-6">Vyfoťte věc a za minutu je inzerát venku.</p>
              <Link href="/listing/new" className="bg-[#CCFF00] text-black px-6 py-3 rounded-lg font-black hover:bg-lime-300 transition-colors inline-block">Přidat inzerát</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
              {current.map((listing) => (
                <article key={listing.id} className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm">
                  <Link href={`/listing/${listing.id}`} className="block aspect-[4/3] bg-gray-100 relative overflow-hidden">
                    {listing.images?.[0] ? (
                      <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">+</div>
                    )}
                    <span className={`absolute top-2 right-2 px-2 py-1 rounded-md text-[10px] font-bold ${statusClass[listing.status]}`}>{statusLabel[listing.status]}</span>
                  </Link>
                  <div className="p-4">
                    <Link href={`/listing/${listing.id}`} className="font-bold text-gray-900 line-clamp-1 hover:underline">{listing.title}</Link>
                    <p className="text-lg font-black mt-1">{price(listing.price)}</p>

                    {listing.status === 'review' ? (
                      <p className="mt-3 text-xs text-amber-900">Některý údaj je nahlášený na Neklikni.cz. Inzerát prověříme ručně, do té doby ho ostatní nevidí.</p>
                    ) : sellingId === listing.id ? (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm font-bold text-gray-900">Komu jste prodali?</p>
                        {buyers.length === 0 ? <p className="text-xs text-gray-500">Přes Férek vám o inzerát nikdo nepsal.</p> : <p className="text-xs text-gray-500">Kupující musí nákup potvrdit, teprve pak se můžete ohodnotit.</p>}
                        {buyers.map(b => (
                          <button key={b.buyer_id} disabled={updatingId === listing.id} onClick={() => confirmSale(listing.id, b.buyer_id)} className="block w-full rounded-lg border border-gray-200 py-2 text-sm font-bold hover:border-black disabled:opacity-50">
                            {b.name}
                          </button>
                        ))}
                        <button disabled={updatingId === listing.id} onClick={() => confirmSale(listing.id, null)} className="block w-full rounded-lg bg-gray-100 py-2 text-sm font-bold text-gray-700 disabled:opacity-50">
                          Prodáno mimo Férek (bez hodnocení)
                        </button>
                        <button onClick={() => setSellingId(null)} className="block w-full py-1 text-xs text-gray-500">Zpět</button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        {listing.status === 'paused' ? (
                          <button disabled={updatingId === listing.id} onClick={() => updateListing(listing.id, { status: 'active' })} className="bg-[#CCFF00] text-black rounded-lg py-2 text-sm font-bold disabled:opacity-50">Aktivovat</button>
                        ) : (
                          <button disabled={updatingId === listing.id} onClick={() => updateListing(listing.id, { status: 'paused' })} className="bg-gray-100 text-gray-700 rounded-lg py-2 text-sm font-bold disabled:opacity-50">Pozastavit</button>
                        )}
                        <button disabled={updatingId === listing.id} onClick={() => startSale(listing.id)} className="bg-blue-50 text-blue-700 rounded-lg py-2 text-sm font-bold disabled:opacity-50">Prodáno</button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          <ArchiveSection
            title="Archiv prodaných"
            empty="Zatím nic prodaného."
            items={archive}
            action={l => (!l.buyer_id ? { text: 'Mimo Férek' } : !l.buyer_confirmed_at ? { text: 'Čeká na potvrzení kupujícího' } : !reviewed.has(l.id) ? { href: `/hodnoceni/${l.id}`, label: 'Ohodnotit kupujícího' } : { text: 'Ohodnoceno' })}
          />
          <ArchiveSection
            title="Moje nákupy"
            empty="Zatím žádné nákupy. Nákup se sem zapíše, když vás prodávající označí jako kupujícího. Potvrďte ho jen tehdy, když jste věc opravdu koupili."
            items={purchases}
            action={l => (!l.buyer_confirmed_at ? { confirm: () => confirmPurchase(l.id), label: 'Potvrdit nákup', busy: updatingId === l.id } : !reviewed.has(l.id) ? { href: `/hodnoceni/${l.id}`, label: 'Ohodnotit prodávajícího' } : { text: 'Ohodnoceno' })}
          />
        </div>
      </main>
      <BottomNav />
    </>
  )
}

function ArchiveSection({
  title,
  empty,
  items,
  action,
}: {
  title: string
  empty: string
  items: Listing[]
  action: (l: Listing) => { href: string; label: string } | { text: string } | { confirm: () => void; label: string; busy: boolean }
}) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-black mb-4">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100 bg-white">
          {items.map(l => {
            const a = action(l)
            return (
              <li key={l.id} className="flex items-center gap-4 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-100">
                  {l.images?.[0] ? <img src={l.images[0]} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/listing/${l.id}`} className="block truncate font-bold text-gray-900 hover:underline">{l.title}</Link>
                  <p className="text-xs text-gray-500">
                    {price(l.price)}
                    {l.sold_at ? ` · prodáno ${new Date(l.sold_at).toLocaleDateString('cs-CZ')}` : ''}
                  </p>
                </div>
                {'href' in a ? (
                  <Link href={a.href} className="shrink-0 rounded-lg bg-[#00BFA6] px-3 py-2 text-xs font-bold text-white hover:bg-teal-600">{a.label}</Link>
                ) : 'confirm' in a ? (
                  <button onClick={a.confirm} disabled={a.busy} className="shrink-0 rounded-lg bg-black px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{a.label}</button>
                ) : (
                  <span className="shrink-0 text-xs text-gray-400">{a.text}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
