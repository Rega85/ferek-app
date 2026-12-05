/**
 * Neklikni API klient pro Férek (a další platformy na Next.js).
 * Zkopíruj do projektu (např. lib/neklikni.ts). Volat JEN na serveru
 * (route handler, server action) — klíč nesmí do prohlížeče.
 *
 * Env: NEKLIKNI_API_KEY=nk_live_...   (vytvoří admin na /admin/api-klice)
 * Závislost: npm i server-only  (pojistka, že se soubor nedostane do klienta)
 *
 * Výpadek Neklikni nesmí shodit Férek: při chybě/timeoutu vrací null
 * a volající pokračuje bez kontroly (fail-open).
 */
import 'server-only'

const BASE = process.env.NEKLIKNI_API_URL ?? 'https://www.neklikni.cz/api/v1'
const TIMEOUT_MS = 2500

export type NeklikniRisk = 'high' | 'elevated' | 'no_reports'

export interface NeklikniLookup {
  type: 'phone' | 'account' | 'email' | 'website' | 'facebook_url'
  value_masked: string
  risk: NeklikniRisk
  reports: {
    count: number
    categories: Array<{ category: string; count: number }>
    first_seen: string | null
    last_seen: string | null
  }
  coi: { listed: boolean; reason: string | null; reported_date: string | null; source_url: string | null }
  /** Zveřejněná varování neklikni.cz s touto hodnotou (od 11/2026). */
  alerts?: { count: number; latest: { title: string; url: string; published_at: string | null } | null }
  checked_at: string
}

export interface NeklikniScan {
  risk: NeklikniRisk
  items: Omit<NeklikniLookup, 'checked_at'>[]
  checked_at: string
}

async function call<T>(path: string, body: unknown): Promise<T | null> {
  const key = process.env.NEKLIKNI_API_KEY
  if (!key) {
    console.warn('NEKLIKNI_API_KEY chybí — kontrola přeskočena')
    return null
  }
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    })
    if (!res.ok) {
      // 400 = nerozpoznaný údaj (normální), ostatní logujeme
      if (res.status !== 400) console.error('Neklikni API', res.status, await res.text())
      return null
    }
    return (await res.json()) as T
  } catch (err) {
    console.error('Neklikni API nedostupné', err)
    return null
  }
}

/** Ověří jeden údaj: telefon, účet, e-mail, web, FB profil. */
export function neklikniLookup(value: string) {
  return call<NeklikniLookup>('/lookup', { value })
}

/** Prověří text zprávy/inzerátu (do 4 000 znaků). */
export function neklikniScan(text: string) {
  return call<NeklikniScan>('/scan', { text })
}
