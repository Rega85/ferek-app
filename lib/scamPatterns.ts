/**
 * Typické vzorce bazarových podvodů v českém prostředí.
 *
 * Doplňuje Neklikni API: Neklikni zná nahlášené telefony, účty a weby,
 * ale čerstvě založenou falešnou doménu („zasilkovna-platba.xyz“) ještě nezná.
 * Tyhle vzorce proto varují podle obsahu zprávy. Nikdy nic neblokují
 * a nikdy netvrdí, že je uživatel podvodník — jen upozorní příjemce.
 *
 * Čistá funkce, bez sítě. Testy: lib/scamPatterns.test.ts
 */

export type ScamReason =
  | 'courier_offer'      // „zajistím si kurýra“, „pošlu přepravní službu“
  | 'payment_link'       // odkaz na „přijetí platby“, „potvrzení platby“
  | 'card_request'       // žádost o číslo karty, CVV, kód z SMS, přihlášení do banky
  | 'move_off_platform'  // „napište mi na WhatsApp/Telegram/e-mail“
  | 'prepayment'         // „pošlete zálohu/peníze předem“
  | 'link'               // jakýkoli odkaz ve zprávě
  | 'contact_shared'     // telefon nebo e-mail ve zprávě

export const SCAM_REASON_TEXT: Record<ScamReason, string> = {
  courier_offer: 'Nabídka „vlastního kurýra“ je nejčastější začátek podvodu. Kurýr si nikdy nevyžaduje vaši kartu.',
  payment_link: 'Odkaz na „přijetí platby“ nebo „potvrzení zásilky“. Pro přijetí peněz nikdy nezadávejte údaje z karty.',
  card_request: 'Zpráva chce údaje z karty, kód z SMS nebo přihlášení do banky. To nikdy nikomu nesdělujte.',
  move_off_platform: 'Přesun na WhatsApp, Telegram nebo e-mail. Mimo Férek vás nemůžeme chránit ani dohledat konverzaci.',
  prepayment: 'Žádost o platbu předem. Neznámému prodejci posílejte peníze až při osobním předání.',
  link: 'Zpráva obsahuje odkaz. Neotvírejte odkazy na platby a přepravu od lidí, které neznáte.',
  contact_shared: 'Zpráva obsahuje telefon nebo e-mail. Domlouvejte se raději tady v chatu.',
}

/** Které důvody jsou samy o sobě vážné (červené varování). */
export const SERIOUS: ReadonlySet<ScamReason> = new Set(['courier_offer', 'payment_link', 'card_request', 'prepayment'])

const norm = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const RULES: Array<[ScamReason, RegExp]> = [
  ['courier_offer', /\b(zajist\w*|objedn\w*|posl\w*|vyzvedn\w*)\b.{0,30}\b(kuryr\w*|prepravc\w*|prepravni\w*|dopravc\w*)\b|\b(kuryr\w*|prepravni sluzb\w*)\b.{0,30}\b(si |vyzvedne|prijede|zajistim|zaplatim)/],
  ['payment_link', /\b(prijet\w*|prevzet\w*|potvrz\w*|obdrz\w*)\s+(platb\w*|penez|castky)|\bplatebni (odkaz|bran\w*)|\bbezpecn\w* (platb\w*|transakc\w*)|\b(zasilkovn\w*|balikovn\w*|ppl|dpd|gls|ceska posta)\b.{0,40}\b(odkaz|link|formular|potvr\w*)/],
  ['card_request', /\b(cislo karty|cisl\w* (vasi |sve )?karty|cvv|cvc|platnost karty|kod z sms|overovaci kod|prihlas\w* (se )?do (internetoveho )?bankovnictvi|udaje (z|o) kart\w*)/],
  ['move_off_platform', /\b(whats ?app|telegram|viber|signal|messenger)\b|\bnapis\w* (mi )?(na )?(email|e-mail|mail)\b/],
  ['prepayment', /\b(zalohu|zaloha|predem|dopredu|nejdriv(e)? (posl|zapla)\w*)\b.{0,40}\b(posl\w*|zapla\w*|uhrad\w*|prevod\w*|penize|castk\w*)|\b(posl\w*|zapla\w*)\b.{0,30}\b(zalohu|predem|dopredu)\b/],
  ['link', /\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(cz|sk|com|net|org|xyz|top|online|site|info|shop|link|click|app|eu|pl|de)\b(\/|\s|$)/],
  ['contact_shared', /(\+?420|\+?421)?[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{3}\b|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/],
]

export function detectScamPatterns(text: string): ScamReason[] {
  const t = norm(text)
  const found: ScamReason[] = []
  for (const [reason, re] of RULES) if (re.test(t)) found.push(reason)
  return found
}
