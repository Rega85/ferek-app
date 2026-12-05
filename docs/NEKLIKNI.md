# Neklikni na Férku: co se ověřuje, jak a kde

Napojení je hotové v kódu. Začne fungovat, až se nastaví `NEKLIKNI_API_KEY` a `SUPABASE_SERVICE_ROLE_KEY` ve Vercelu.

## Co se ověřuje

| co | odkud | jak |
| --- | --- | --- |
| Telefonní čísla | text inzerátu, zprávy v chatu | Neklikni `/api/v1/scan`: hlášení v databázi Neklikni |
| Bankovní účty | text inzerátu, zprávy v chatu | Neklikni `/scan` |
| E-maily | text inzerátu, zprávy v chatu | Neklikni `/scan` |
| Weby a odkazy | text inzerátu, zprávy v chatu | Neklikni `/scan` + seznam rizikových e-shopů ČOI |
| Typické podvodné věty | zprávy v chatu (a inzeráty) | lokálně v `lib/scamPatterns.ts`, bez sítě |

Lokální vzorce chytají to, co Neklikni ještě nezná (čerstvě založená falešná doména):

- nabídka „vlastního kurýra“ (`courier_offer`)
- odkaz na „přijetí platby“, „potvrzení zásilky“, falešná Zásilkovna/PPL/DPD (`payment_link`)
- žádost o číslo karty, CVV, kód z SMS, přihlášení do banky (`card_request`)
- platba předem nebo záloha (`prepayment`)
- přesun na WhatsApp, Telegram, e-mail (`move_off_platform`)
- jakýkoli odkaz, telefon nebo e-mail ve zprávě (`link`, `contact_shared`, jen mírné upozornění)

## Jak to funguje

```
Zpráva v chatu
  uživatel odešle -> server (app/chat/[id]/send, app/listing/[id]/contact)
    -> lib/safety.checkText: Neklikni /scan (max 2,5 s) + lokální vzorce
    -> zpráva se uloží (vždy, nic se neblokuje)
    -> výsledek risk + důvody zapíše server do messages.risk / risk_reasons
    -> příjemce vidí u zprávy varování (components/RiskNotice), odesílatel jen poznámku
    -> e-mail příjemci má při rizikové zprávě upozornění

Inzerát
  prodejce zveřejní -> inzerát je hned venku
    -> formulář zavolá POST /api/listings/{id}/check
    -> stejná kontrola nad názvem a popisem
    -> risk 'high' (údaj nahlášený jako podvod nebo web na seznamu ČOI) = status 'review',
       inzerát zmizí z nabídky a čeká na člověka
    -> risk 'elevated' = žlutý pruh na inzerátu „buďte opatrní“
    -> bez nálezu a s proběhlou kontrolou = šedý štítek „Zkontrolováno přes Neklikni.cz · bez hlášení“
```

Úrovně rizika:

| risk | kdy | co uvidí uživatel |
| --- | --- | --- |
| `high` | Neklikni hlásí údaj jako podvod, nebo web je na seznamu ČOI | červené varování; inzerát jde do kontroly |
| `elevated` | Neklikni má hlášení, nebo zpráva obsahuje vážný vzorec (kurýr, platební odkaz, karta, záloha) | červené varování „Pozor, tohle vypadá jako podvod“ |
| `warning` | jen mírný vzorec (odkaz, telefon, WhatsApp) | žluté „Buďte opatrní“ |
| `no_reports` | nic | nic |

Zásady:

- **Fail-open.** Když Neklikni neodpoví do 2,5 s, zpráva se pošle bez části kontroly. Výpadek Neklikni nesmí shodit Férek.
- **Nic neblokujeme automaticky** kromě skrytí inzerátu s nahlášeným údajem. Nikoho neoznačujeme za podvodníka, jen varujeme.
- **Klíč nikdy do prohlížeče.** Volání jde jen ze serveru (`lib/neklikni.ts` má `import 'server-only'`).

## Kde to je v kódu

| soubor | co dělá |
| --- | --- |
| `lib/neklikni.ts` | klient Neklikni API (kopie `docs/api/neklikni-client.ts` z repa neklikni.cz) |
| `lib/scamPatterns.ts` | lokální vzorce + texty varování, testy v `lib/scamPatterns.test.mts` |
| `lib/safety.ts` | spojí Neklikni a vzorce do jednoho výsledku |
| `lib/chat.ts` | odeslání zprávy: kontrola, uložení, zápis výsledku, e-mail |
| `app/api/listings/[id]/check/route.ts` | kontrola inzerátu a doplnění polohy |
| `components/RiskNotice.tsx` | varování pod zprávou |

## Co nastavit

| proměnná (Vercel → Settings → Environment Variables) | odkud |
| --- | --- |
| `NEKLIKNI_API_KEY` | neklikni.cz → /admin/api-klice, vytvořit klíč pro klienta „Férek“ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → projekt ferek-app → Settings → API → service_role (tajné, jen server) |
| `NEKLIKNI_API_URL` | nepovinné, výchozí `https://www.neklikni.cz/api/v1` |

## Další krok (F2)

- Tlačítko „Nahlásit“ na Férku posílat i do Neklikni (nové hlášení do databáze), aby Férek databázi i plnil. Potřebuje na straně Neklikni endpoint pro hlášení přes API.
- Admin stránka pro inzeráty ve stavu `review` a pro tabulku `reports`.
