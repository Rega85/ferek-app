import { SCAM_REASON_TEXT, type ScamReason } from '@/lib/scamPatterns'

const NEKLIKNI_TEXT: Record<string, string> = {
  neklikni_high: 'Telefon, účet nebo web z této zprávy už lidé nahlásili na Neklikni.cz jako podvod.',
  neklikni_elevated: 'Údaj z této zprávy se objevuje v hlášeních na Neklikni.cz.',
  coi_listed: 'Web z této zprávy je na seznamu rizikových e-shopů České obchodní inspekce.',
}

/** Varování pod zprávou v chatu. Vidí ho příjemce, odesílatel jen jemnou poznámku. */
export default function RiskNotice({ risk, reasons, forSender }: { risk: string | null; reasons: string[] | null; forSender: boolean }) {
  if (!risk || risk === 'no_reports' || !reasons?.length) return null
  if (forSender) {
    return <p className="mt-2 text-[11px] text-gray-400">Příjemci se u této zprávy zobrazí bezpečnostní upozornění.</p>
  }
  const serious = risk === 'high' || risk === 'elevated'
  const texts = reasons
    .map((r) => NEKLIKNI_TEXT[r] ?? SCAM_REASON_TEXT[r as ScamReason])
    .filter(Boolean)
  return (
    <div className={`mt-2 rounded-md px-3 py-2 text-xs leading-snug ${serious ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-900'}`}>
      <p className="font-bold">{serious ? 'Pozor, tohle vypadá jako podvod' : 'Buďte opatrní'}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4">
        {texts.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </div>
  )
}
