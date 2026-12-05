import 'server-only'
import { neklikniScan, type NeklikniRisk } from '@/lib/neklikni'
import { detectScamPatterns, SERIOUS, type ScamReason } from '@/lib/scamPatterns'

export type MessageRisk = 'high' | 'elevated' | 'warning' | 'no_reports'

export interface SafetyResult {
  risk: MessageRisk
  /** Důvody: vzorce z lib/scamPatterns + 'neklikni_high' / 'neklikni_elevated' / 'coi_listed' */
  reasons: string[]
  /** Došlo k dotazu na Neklikni (false = klíč chybí nebo API nedostupné) */
  neklikniChecked: boolean
}

const order: Record<MessageRisk, number> = { no_reports: 0, warning: 1, elevated: 2, high: 3 }
const max = (a: MessageRisk, b: MessageRisk) => (order[a] >= order[b] ? a : b)

/**
 * Kontrola textu zprávy nebo inzerátu:
 * 1) Neklikni /scan — nahlášené telefony, účty, e-maily, weby, ČOI seznam
 * 2) lokální vzorce typických podvodů (kurýr, platební odkaz, karta, záloha…)
 *
 * Fail-open: při výpadku Neklikni se zpráva normálně odešle, jen bez části kontroly.
 */
export async function checkText(text: string): Promise<SafetyResult> {
  const patterns: ScamReason[] = detectScamPatterns(text)
  const reasons: string[] = [...patterns]
  let risk: MessageRisk = 'no_reports'

  if (patterns.some((p) => SERIOUS.has(p))) risk = 'elevated'
  else if (patterns.length > 0) risk = 'warning'

  const scan = await neklikniScan(text.slice(0, 4000))
  if (scan) {
    const nk: NeklikniRisk = scan.risk
    if (nk === 'high') { risk = max(risk, 'high'); reasons.push('neklikni_high') }
    if (nk === 'elevated') { risk = max(risk, 'elevated'); reasons.push('neklikni_elevated') }
    if (scan.items.some((i) => i.coi?.listed)) { risk = max(risk, 'high'); reasons.push('coi_listed') }
  }

  return { risk, reasons, neklikniChecked: scan !== null }
}
