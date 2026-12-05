import 'server-only'
import { after } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { checkText } from '@/lib/safety'
import { createAdminClient } from '@/lib/supabase/admin'
import { notifyNewMessage } from '@/lib/notify'

/**
 * Odeslání zprávy: kontrola (Neklikni + vzorce) -> uložení -> zápis výsledku
 * kontroly (jen server) -> e-mail příjemci až po odpovědi.
 * Zprávy se nedají upravit ani smazat (viz migrace F1).
 */
export async function sendMessage(
  supabase: SupabaseClient,
  opts: { conversationId: string; senderId: string; recipientId: string; listingTitle: string; content: string }
) {
  const content = opts.content.trim().slice(0, 2000)
  if (!content) return { ok: false as const }

  const safety = await checkText(content)

  const { data: message, error } = await supabase
    .from('messages')
    .insert({ conversation_id: opts.conversationId, sender_id: opts.senderId, content })
    .select('id')
    .single()
  if (error || !message) {
    console.error('Zprávu se nepodařilo uložit', error)
    return { ok: false as const }
  }

  await supabase
    .from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('id', opts.conversationId)

  const admin = createAdminClient()
  if (admin) {
    await admin
      .from('messages')
      .update({ risk: safety.risk, risk_reasons: safety.reasons, checked_at: new Date().toISOString() })
      .eq('id', message.id)
  }

  after(() =>
    notifyNewMessage({
      conversationId: opts.conversationId,
      messageId: message.id,
      senderId: opts.senderId,
      recipientId: opts.recipientId,
      listingTitle: opts.listingTitle,
      risky: safety.risk === 'high' || safety.risk === 'elevated',
    })
  )

  return { ok: true as const, messageId: message.id }
}
