'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

/** Počet nepřečtených zpráv. Aktualizuje se živě. */
export default function UnreadBadge({ className = '' }: { className?: string }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const supabase = createClient()
    let userId: string | null = null
    let channel: ReturnType<typeof supabase.channel> | null = null

    const load = async () => {
      if (!userId) return
      const { count: c } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false)
        .neq('sender_id', userId)
      setCount(c ?? 0)
    }

    supabase.auth.getSession().then(({ data }) => {
      userId = data.session?.user.id ?? null
      if (!userId) return
      load()
      channel = supabase
        .channel(`unread-${userId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, load)
        .subscribe()
    })

    const onChange = () => load()
    window.addEventListener('ferek:unread-changed', onChange)
    return () => {
      window.removeEventListener('ferek:unread-changed', onChange)
      if (channel) supabase.removeChannel(channel)
    }
  }, [])

  if (count === 0) return null
  return (
    <span className={`inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-black leading-5 text-white ${className}`}>
      {count > 99 ? '99+' : count}
    </span>
  )
}
