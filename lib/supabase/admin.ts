import 'server-only'
import { createClient } from '@supabase/supabase-js'

/**
 * Supabase klient se service role klíčem. JEN na serveru.
 * Zapisuje to, co klient sám nesmí: výsledky kontroly Neklikni,
 * stav 'review', souřadnice z geokódování.
 *
 * Bez SUPABASE_SERVICE_ROLE_KEY vrací null a volající pokračuje bez zápisu.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY chybí — serverový zápis přeskočen')
    return null
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
