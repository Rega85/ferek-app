type Props = {
  back: string
  listingId?: string
  userId?: string
  messageId?: string
  label?: string
  compact?: boolean
}

const REASONS: Array<[string, string]> = [
  ['scam', 'Podvod nebo pokus o podvod'],
  ['fake_payment_link', 'Falešný odkaz na platbu nebo kurýra'],
  ['counterfeit', 'Padělek'],
  ['illegal', 'Nelegální zboží nebo obsah'],
  ['offensive', 'Urážlivé nebo nevhodné'],
  ['spam', 'Spam nebo duplicitní inzerát'],
  ['other', 'Něco jiného'],
]

/** Nahlášení bez JavaScriptu: rozbalovací formulář, odesílá na /api/report. */
export default function ReportButton({ back, listingId, userId, messageId, label = 'Nahlásit', compact }: Props) {
  return (
    <details className={compact ? 'inline-block text-left' : 'text-left'}>
      <summary className="cursor-pointer list-none text-xs font-bold text-gray-500 hover:text-red-600 [&::-webkit-details-marker]:hidden">
        {label}
      </summary>
      <form action="/api/report" method="post" className="mt-2 w-72 max-w-full space-y-2 rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
        <input type="hidden" name="back" value={back} />
        {listingId ? <input type="hidden" name="listing_id" value={listingId} /> : null}
        {userId ? <input type="hidden" name="reported_user_id" value={userId} /> : null}
        {messageId ? <input type="hidden" name="message_id" value={messageId} /> : null}
        <select name="reason" required defaultValue="" className="w-full rounded-md border border-gray-200 px-2 py-2 text-sm text-gray-900">
          <option value="" disabled>Co se děje?</option>
          {REASONS.map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
        <textarea name="note" maxLength={2000} placeholder="Podrobnosti (nepovinné)" className="h-20 w-full resize-none rounded-md border border-gray-200 px-2 py-2 text-sm text-gray-900" />
        <button className="w-full rounded-md bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-700">Odeslat nahlášení</button>
        <p className="text-[11px] leading-snug text-gray-500">Nahlášení prověří člověk. Zneužití nahlašování může vést k omezení účtu.</p>
      </form>
    </details>
  )
}
