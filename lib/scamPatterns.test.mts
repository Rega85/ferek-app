import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detectScamPatterns } from './scamPatterns.ts'

const has = (text: string, reason: string) => detectScamPatterns(text).includes(reason as never)

test('kurýrní podvod', () => {
  assert.ok(has('Mám zájem o koupi, pokud vám nevadí, že si zajistím kurýra', 'courier_offer'))
})

test('platební odkaz', () => {
  assert.ok(has('Pro přijetí platby klikněte na odkaz zasilkovna-platba.xyz/form', 'payment_link'))
  assert.ok(has('Prosím o potvrzení platby přes odkaz od PPL', 'payment_link'))
})

test('údaje z karty', () => {
  assert.ok(has('Pošlete mi číslo karty a CVV', 'card_request'))
  assert.ok(has('Přepište mi kód z SMS', 'card_request'))
})

test('přesun mimo Férek a kontakt', () => {
  const r = detectScamPatterns('Napište mi na WhatsApp +420 777 123 456')
  assert.ok(r.includes('move_off_platform'))
  assert.ok(r.includes('contact_shared'))
})

test('platba předem', () => {
  assert.ok(has('Pošlete zálohu 500 Kč předem na účet', 'prepayment'))
})

test('běžná zpráva nic nespouští', () => {
  assert.deepEqual(detectScamPatterns('Dobrý den, je kolo ještě k dispozici? Můžu se zastavit v sobotu.'), [])
  assert.deepEqual(detectScamPatterns('Cena je 1.200 Kč, rozměr 12.5 cm'), [])
})
