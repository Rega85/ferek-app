'use client'

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from 'react'

export type MapListing = {
  id: string
  title: string
  price: number
  location_city: string | null
  location_lat: number
  location_lng: number
  image: string | null
}

const CZ_CENTER = { lat: 49.8, lng: 15.5 }
const RADIUS_KM = 10

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

const priceText = (p: number) => (p === 0 ? 'Zdarma' : `${(p / 100).toLocaleString('cs-CZ')} Kč`)
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

let loader: Promise<any> | null = null
function loadGoogleMaps(key: string): Promise<any> {
  const w = window as any
  if (w.google?.maps?.importLibrary) return Promise.resolve(w.google)
  if (loader) return loader
  loader = new Promise((resolve, reject) => {
    w.__ferekMapsReady = () => resolve(w.google)
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&language=cs&region=CZ&callback=__ferekMapsReady`
    s.async = true
    s.onerror = () => reject(new Error('Google Maps se nepodařilo načíst'))
    document.head.appendChild(s)
  })
  return loader
}

/**
 * Mapa inzerátů: špendlík = přibližné místo inzerátu (obec, ~1 km).
 * Klik na špendlík ukáže fotku, cenu a odkaz na inzerát, odkud jde napsat prodejci.
 * „Kolem mě“ spočítá inzeráty do 10 km od uživatele.
 */
export default function ListingsMap({ listings, apiKey, focusCity }: { listings: MapListing[]; apiKey?: string; focusCity?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [mapError, setMapError] = useState<string | null>(null)

  const nearby = useMemo(
    () => (me ? listings.filter((l) => distanceKm(me, { lat: l.location_lat, lng: l.location_lng }) <= RADIUS_KM) : []),
    [me, listings]
  )

  useEffect(() => {
    if (!apiKey || !el.current) return
    let cancelled = false
    loadGoogleMaps(apiKey)
      .then(async (google) => {
        if (cancelled || !el.current) return
        const { Map, InfoWindow } = await google.maps.importLibrary('maps')
        const { AdvancedMarkerElement } = await google.maps.importLibrary('marker')
        const map = new Map(el.current, {
          center: CZ_CENTER,
          zoom: 7,
          mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID',
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        })
        mapRef.current = map
        const info = new InfoWindow()
        const bounds = new google.maps.LatLngBounds()

        // víc inzerátů ve stejné obci = jeden špendlík s počtem
        const groups = new globalThis.Map<string, MapListing[]>()
        for (const l of listings) {
          const k = `${l.location_lat.toFixed(2)},${l.location_lng.toFixed(2)}`
          groups.set(k, [...(groups.get(k) ?? []), l])
        }

        for (const items of groups.values()) {
          const pos = { lat: items[0].location_lat, lng: items[0].location_lng }
          const pin = document.createElement('div')
          pin.className = 'ferek-pin'
          pin.textContent = items.length > 1 ? String(items.length) : priceText(items[0].price)
          const marker = new AdvancedMarkerElement({ map, position: pos, content: pin, title: items.length > 1 ? `${items.length} inzerátů` : items[0].title })
          marker.addListener('click', () => {
            const html = items
              .slice(0, 8)
              .map(
                (l) => `<a href="/listing/${l.id}" style="display:flex;gap:8px;align-items:center;text-decoration:none;color:#111;margin:6px 0">
                  ${l.image ? `<img src="${esc(l.image)}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:6px"/>` : ''}
                  <span><strong style="display:block;font-size:13px">${esc(l.title)}</strong><span style="font-size:12px">${priceText(l.price)} · ${esc(l.location_city ?? '')}</span></span></a>`
              )
              .join('')
            const more = items.length > 8 ? `<p style="font-size:12px;color:#555">a dalších ${items.length - 8} v seznamu pod mapou</p>` : ''
            info.setContent(`<div style="max-width:260px">${html}${more}<p style="font-size:11px;color:#666;margin-top:6px">Otevřete inzerát a napište prodejci přes chat Férku.</p></div>`)
            info.open({ map, anchor: marker })
          })
          bounds.extend(pos)
        }

        if (listings.length > 0 && !focusCity) map.fitBounds(bounds, 48)
        if (focusCity && listings.length > 0) {
          map.setCenter(bounds.getCenter())
          map.setZoom(11)
        }
        if (listings.length === 1) map.setZoom(12)
      })
      .catch((e: Error) => setMapError(e.message))
    return () => {
      cancelled = true
    }
  }, [apiKey, listings, focusCity])

  const locateMe = () => {
    setGeoError(null)
    if (!navigator.geolocation) return setGeoError('Prohlížeč nepodporuje určení polohy.')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = { lat: p.coords.latitude, lng: p.coords.longitude }
        setMe(pos)
        if (mapRef.current) {
          mapRef.current.setCenter(pos)
          mapRef.current.setZoom(11)
        }
      },
      () => setGeoError('Polohu se nepodařilo zjistit. Povolte ji v prohlížeči, nebo zadejte město.'),
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={locateMe} className="rounded-lg bg-black px-4 py-2.5 text-sm font-bold text-white hover:bg-gray-800">
          Inzeráty kolem mě
        </button>
        {me ? (
          <p className="text-sm font-bold text-gray-900">
            {nearby.length === 0 ? `Do ${RADIUS_KM} km zatím nic není.` : `${nearby.length} ${nearby.length === 1 ? 'inzerát' : nearby.length < 5 ? 'inzeráty' : 'inzerátů'} do ${RADIUS_KM} km od vás`}
          </p>
        ) : null}
        {geoError ? <p className="text-sm text-red-700">{geoError}</p> : null}
      </div>

      {apiKey && !mapError ? (
        <div ref={el} className="h-[380px] w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100 lg:h-[540px]" />
      ) : (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-600">
          {mapError ?? 'Mapa se připravuje.'} Inzeráty najdete v seznamu pod mapou.
        </div>
      )}

      {me && nearby.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {nearby
            .map((l) => ({ l, d: distanceKm(me, { lat: l.location_lat, lng: l.location_lng }) }))
            .sort((a, b) => a.d - b.d)
            .slice(0, 10)
            .map(({ l, d }) => (
              <li key={l.id}>
                <a href={`/listing/${l.id}`} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2 hover:border-black">
                  {l.image ? <img src={l.image} alt="" className="h-12 w-12 rounded-md object-cover" /> : <span className="h-12 w-12 rounded-md bg-gray-100" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-gray-900">{l.title}</span>
                    <span className="text-xs text-gray-500">{priceText(l.price)} · cca {Math.max(1, Math.round(d))} km</span>
                  </span>
                </a>
              </li>
            ))}
        </ul>
      ) : null}
      <p className="text-xs text-gray-500">Místo na mapě je přibližné (střed obce). Přesnou adresu Férek nikdy nezveřejňuje.</p>
    </div>
  )
}
