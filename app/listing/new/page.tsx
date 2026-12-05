'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import type { User } from '@supabase/supabase-js'
import AppNavbar from '@/components/AppNavbar'
import { getSellerTips } from '@/utils/sellerTips'

const CATEGORIES = ['Elektronika', 'Oblečení', 'Domácnost', 'Auto-moto', 'Sport', 'Zvířata', 'Knihy', 'Hračky', 'Ostatní']
const MAX_PHOTOS = 8
const MAX_SIDE = 1600
const LAST_CITY_KEY = 'ferek:last-city'

/** Zmenší fotku z mobilu (často 5–10 MB) na JPEG max 1600 px. Upload je pak rychlý. */
async function shrinkImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.82))
  } catch {
    return file
  }
}

/**
 * Vložení inzerátu na jedné obrazovce: fotky → název → cena → kategorie → město → Zveřejnit.
 * Po uložení server zkontroluje text přes Neklikni a doplní přibližnou polohu pro mapu.
 */
export default function NewListingPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [photos, setPhotos] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [isFree, setIsFree] = useState(false)
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [description, setDescription] = useState('')
  const [showMore, setShowMore] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()
  const [supabase] = useState(() => createClient())
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) {
        router.push('/auth/login?next=/listing/new')
        return
      }
      setUser(session.user)
      try {
        setCity(localStorage.getItem(LAST_CITY_KEY) ?? '')
      } catch {}
      setLoading(false)
    })
  }, [supabase, router])

  const addFiles = (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/')).slice(0, MAX_PHOTOS - photos.length)
    setPhotos((p) => [...p, ...images])
    setPreviews((p) => [...p, ...images.map((f) => URL.createObjectURL(f))])
  }

  const removePhoto = (i: number) => {
    URL.revokeObjectURL(previews[i])
    setPhotos((p) => p.filter((_, j) => j !== i))
    setPreviews((p) => p.filter((_, j) => j !== i))
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100 }),
      () => setErrors((e) => ({ ...e, city: 'Polohu se nepodařilo zjistit, napište město.' }))
    )
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (photos.length === 0) e.photos = 'Přidejte aspoň jednu fotku.'
    if (title.trim().length < 3) e.title = 'Napište, co prodáváte.'
    if (!isFree && !(parseFloat(price) > 0)) e.price = 'Zadejte cenu, nebo zaškrtněte Zdarma.'
    if (!category) e.category = 'Vyberte kategorii.'
    if (!city.trim()) e.city = 'Napište město nebo obec.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    if (!user || !validate()) return
    setSubmitting(true)
    try {
      setStatus('Nahrávám fotky…')
      const urls = await Promise.all(
        photos.map(async (photo, i) => {
          const blob = await shrinkImage(photo)
          const path = `${user.id}/${Date.now()}-${i}-${Math.random().toString(36).slice(2)}.jpg`
          const { error } = await supabase.storage.from('listings').upload(path, blob, { contentType: 'image/jpeg' })
          if (error) throw error
          return supabase.storage.from('listings').getPublicUrl(path).data.publicUrl
        })
      )

      setStatus('Ukládám inzerát…')
      const { data, error } = await supabase
        .from('listings')
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim() || null,
          price: isFree ? 0 : Math.round(parseFloat(price) * 100),
          category,
          location_city: city.trim(),
          ...(coords ? { location_lat: coords.lat, location_lng: coords.lng } : {}),
          images: urls,
          status: 'active',
        })
        .select('id')
        .single()
      if (error || !data) throw error ?? new Error('Inzerát se nepodařilo uložit')

      try {
        localStorage.setItem(LAST_CITY_KEY, city.trim())
      } catch {}

      setStatus('Kontrola přes Neklikni.cz…')
      await fetch(`/api/listings/${data.id}/check`, { method: 'POST' }).catch(() => null)
      router.push(`/listing/${data.id}`)
    } catch (err) {
      console.error(err)
      setStatus(null)
      setErrors({ submit: 'Inzerát se nepodařilo zveřejnit. Zkontrolujte připojení a zkuste to znovu.' })
    } finally {
      setSubmitting(false)
    }
  }

  const tips = getSellerTips({ title, description, priceCZK: isFree ? 0 : parseFloat(price) || 0, photoCount: photos.length })

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
      </div>
    )
  }

  const input = (err?: string) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#00BFA6] ${err ? 'border-red-400' : 'border-gray-300'}`

  return (
    <>
      <AppNavbar />
      <main className="min-h-screen bg-gray-50 pb-28 pt-20">
        <div className="mx-auto max-w-xl space-y-6 px-4 py-6">
          <h1 className="text-3xl font-black text-gray-900">Prodat věc</h1>

          <section>
            <div className="grid grid-cols-3 gap-2">
              {previews.map((url, i) => (
                <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
                  <img src={url} alt={`Fotka ${i + 1}`} className="h-full w-full object-cover" />
                  <button type="button" onClick={() => removePhoto(i)} aria-label="Odebrat fotku" className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">×</button>
                  {i === 0 ? <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">Hlavní</span> : null}
                </div>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className={`flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed text-gray-600 ${errors.photos ? 'border-red-400' : 'border-gray-300'} ${photos.length === 0 ? 'col-span-3 aspect-[3/1]' : ''}`}
                >
                  <span className="text-3xl leading-none">+</span>
                  <span className="mt-1 text-sm font-bold">{photos.length === 0 ? 'Vyfotit nebo vybrat fotky' : 'Další fotka'}</span>
                </button>
              ) : null}
            </div>
            <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = '' }} />
            {errors.photos ? <p className="mt-1 text-sm text-red-600">{errors.photos}</p> : <p className="mt-1 text-xs text-gray-500">Až {MAX_PHOTOS} fotek. Víc úhlů = rychlejší prodej.</p>}
          </section>

          <label className="block">
            <span className="mb-1 block text-sm font-bold text-gray-900">Co prodáváte</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={input(errors.title)} placeholder="Např. dětské kolo 20″" />
            {errors.title ? <span className="text-sm text-red-600">{errors.title}</span> : null}
          </label>

          <div>
            <span className="mb-1 block text-sm font-bold text-gray-900">Cena</span>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input type="number" inputMode="numeric" min="0" value={isFree ? '' : price} disabled={isFree} onChange={(e) => setPrice(e.target.value)} className={`${input(errors.price)} pr-12`} placeholder="500" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">Kč</span>
              </div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-800">
                <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} className="h-5 w-5" /> Zdarma
              </label>
            </div>
            {errors.price ? <span className="text-sm text-red-600">{errors.price}</span> : null}
          </div>

          <div>
            <span className="mb-2 block text-sm font-bold text-gray-900">Kategorie</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} className={`rounded-full border px-3.5 py-2 text-sm font-bold ${category === c ? 'border-[#00BFA6] bg-[#00BFA6] text-white' : 'border-gray-300 bg-white text-gray-700'}`}>
                  {c}
                </button>
              ))}
            </div>
            {errors.category ? <span className="text-sm text-red-600">{errors.category}</span> : null}
          </div>

          <div>
            <span className="mb-1 block text-sm font-bold text-gray-900">Kde</span>
            <div className="flex gap-2">
              <input value={city} onChange={(e) => setCity(e.target.value)} className={input(errors.city)} placeholder="Teplice" />
              <button type="button" onClick={useMyLocation} className={`shrink-0 rounded-xl border px-3 text-sm font-bold ${coords ? 'border-[#00BFA6] text-[#00897a]' : 'border-gray-300 text-gray-700'}`}>
                {coords ? 'Poloha ✓' : 'Moje poloha'}
              </button>
            </div>
            {errors.city ? <span className="text-sm text-red-600">{errors.city}</span> : <span className="text-xs text-gray-500">Na mapě ukážeme jen přibližné místo, ne adresu.</span>}
          </div>

          {showMore ? (
            <label className="block">
              <span className="mb-1 block text-sm font-bold text-gray-900">Popis</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={4000} className={`${input()} h-32 resize-none`} placeholder="Stav, rozměry, vady, jak předáte…" />
            </label>
          ) : (
            <button type="button" onClick={() => setShowMore(true)} className="text-sm font-bold text-gray-700 underline">+ Přidat popis (doporučeno)</button>
          )}

          {tips.length > 0 && photos.length > 0 && title ? (
            <ul className="list-disc space-y-1 rounded-xl border border-gray-200 bg-white p-4 pl-8 text-sm text-gray-600">
              {tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          ) : null}

          {errors.submit ? <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{errors.submit}</p> : null}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 p-3 backdrop-blur">
          <div className="mx-auto max-w-xl">
            <button onClick={submit} disabled={submitting} className="w-full rounded-xl bg-[#00BFA6] py-4 text-lg font-black text-white hover:bg-teal-600 disabled:opacity-60">
              {submitting ? status ?? 'Zveřejňuji…' : 'Zveřejnit inzerát'}
            </button>
            <p className="mt-1 text-center text-[11px] text-gray-500">Zveřejněním souhlasíte s <a href="/podminky" className="underline">obchodními podmínkami</a>. Za zboží a popis odpovídá prodávající.</p>
          </div>
        </div>
      </main>
    </>
  )
}
