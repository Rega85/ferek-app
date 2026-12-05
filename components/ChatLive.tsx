'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

/**
 * Živý chat: nová zpráva se objeví bez obnovení stránky (Supabase Realtime)
 * a zprávy od druhé strany se označí jako přečtené.
 */
export default function ChatLive({ conversationId, userId }: { conversationId: string; userId: string }) {
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId)
      .eq('is_read', false)
      .then(() => window.dispatchEvent(new Event('ferek:unread-changed')))

    const channel = supabase
      .channel(`chat-${conversationId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        () => router.refresh()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, userId, router])

  useEffect(() => {
    document.getElementById('chat-end')?.scrollIntoView({ block: 'end' })
  })

  return null
}
