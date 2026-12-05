import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * E-mail o nové zprávě. Posílá přes Resend (https://resend.com), stačí env:
 *   RESEND_API_KEY=re_...
 *   NOTIFY_FROM="Férek <notifikace@ferek.cz>"   (doména ověřená v Resendu)
 *   NEXT_PUBLIC_SITE_URL=https://ferek.cz
 * Bez klíče se nic neposílá (žádná chyba).
 *
 * Aby nechodila lavina e-mailů, posíláme jen u první nepřečtené zprávy
 * od stejného odesílatele v konverzaci.
 */
export async function notifyNewMessage(opts: {
  conversationId: string
  messageId: string
  senderId: string
  recipientId: string
  listingTitle: string
  risky: boolean
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.NOTIFY_FROM
  if (!apiKey || !from) return

  const admin = createAdminClient()
  if (!admin) return

  const { count } = await admin
    .from('messages')
    .select('id', { count: 'exact', head: true })
    .eq('conversation_id', opts.conversationId)
    .eq('sender_id', opts.senderId)
    .eq('is_read', false)
    .neq('id', opts.messageId)
  if ((count ?? 0) > 0) return

  const { data: recipient } = await admin.from('users').select('email').eq('id', opts.recipientId).single()
  if (!recipient?.email) return

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ferek-app.vercel.app'
  const link = `${site}/chat/${opts.conversationId}`
  const warning = opts.risky
    ? '<p style="color:#b45309"><strong>Pozor:</strong> zpráva obsahuje údaje, které vypadají jako typický podvod. Než odpovíte, přečtěte si varování v chatu.</p>'
    : ''

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: recipient.email,
        subject: `Nová zpráva k inzerátu „${opts.listingTitle}“`,
        html: `<p>Máte novou zprávu na Férku k inzerátu <strong>${escapeHtml(opts.listingTitle)}</strong>.</p>${warning}<p><a href="${link}">Otevřít konverzaci</a></p><p style="color:#6b7280;font-size:12px">Férek nikdy nechce údaje z vaší karty ani kódy z SMS.</p>`,
      }),
      signal: AbortSignal.timeout(5000),
    })
  } catch (err) {
    console.error('Notifikace e-mailem selhala', err)
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
