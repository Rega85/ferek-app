import 'server-only'

/**
 * Převod města na přibližné souřadnice přes Google Geocoding API.
 * Env: GOOGLE_MAPS_SERVER_KEY (serverový klíč s povoleným Geocoding API).
 *
 * Kvůli bezpečnosti prodejců ukládáme jen střed obce / čtvrti, zaokrouhlený
 * na ~1 km. Přesnou adresu Férek nikdy neukazuje.
 */
export async function geocodeCity(city: string): Promise<{ lat: number; lng: number } | null> {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY
  if (!key || !city.trim()) return null
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
  url.searchParams.set('address', city)
  url.searchParams.set('components', 'country:CZ')
  url.searchParams.set('language', 'cs')
  url.searchParams.set('key', key)
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000), cache: 'no-store' })
    if (!res.ok) return null
    const data = (await res.json()) as { status: string; results?: Array<{ geometry: { location: { lat: number; lng: number } } }> }
    const loc = data.results?.[0]?.geometry.location
    return loc ? roundCoords(loc.lat, loc.lng) : null
  } catch {
    return null
  }
}

/** Zaokrouhlení na 2 desetinná místa (~1 km), aby nešlo dohledat dům prodejce. */
export function roundCoords(lat: number, lng: number) {
  return { lat: Math.round(lat * 100) / 100, lng: Math.round(lng * 100) / 100 }
}
