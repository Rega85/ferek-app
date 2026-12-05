# Co musí udělat Pavel (F1)

Pořadí je důležité: nejdřív databáze, pak klíče, pak nasazení.

## 1. Databáze (5 minut)

Spustit migraci `supabase/migrations/20261205000000_f1_archiv_hodnoceni.sql` v Supabase → projekt **ferek-app** → SQL Editor. Je idempotentní, jde pustit opakovaně.

Co udělá: zakáže mazání inzerátů, zpráv a konverzací; přidá archiv prodaných s kupujícím, hodnocení, nahlašování, souřadnice pro mapu, sloupce pro výsledek kontroly zpráv a realtime pro chat.

**Bez migrace nová verze nefunguje** (mapa, hodnocení, nahlášení a kontrola zpráv sahají na nové sloupce a tabulky). Migraci spustit dřív, než se PR zmerguje.

## 2. Klíče ve Vercelu (15 minut)

Vercel → ferek-app → Settings → Environment Variables (Production i Preview):

| proměnná | odkud | k čemu |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role | server zapisuje výsledky kontroly a skrývá nahlášené inzeráty |
| `NEKLIKNI_API_KEY` | neklikni.cz → /admin/api-klice → nový klíč „Férek“ | kontrola inzerátů a zpráv |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Cloud → APIs: Maps JavaScript API; omezit na doménu ferek.cz a *.vercel.app | mapa |
| `GOOGLE_MAPS_SERVER_KEY` | Google Cloud → APIs: Geocoding API; omezit na API, ne na doménu | převod města na souřadnice |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Google Cloud → Map Management → nové Map ID (JavaScript, Vector) | vzhled mapy, nepovinné |
| `RESEND_API_KEY` | resend.com → API Keys | e-mail o nové zprávě |
| `NOTIFY_FROM` | např. `Férek <notifikace@ferek.cz>`, doména ověřená v Resendu | odesílatel e-mailů |
| `NEXT_PUBLIC_SITE_URL` | `https://ferek.cz` (zatím `https://ferek-app.vercel.app`) | odkazy v e-mailech |

Každý klíč je nepovinný: bez něj daná funkce mlčí, ale nic nespadne. Bez `SUPABASE_SERVICE_ROLE_KEY` a `NEKLIKNI_API_KEY` ale **neběží kontrola**, a texty na webu ji slibují.

Pozor na cenu: každá zpráva v chatu = 1 dotaz na Neklikni API a každý nový inzerát = 1 dotaz na Geocoding. Nastav Férku v Neklikni tarif s rezervou a v Google Cloud rozpočtový alarm.

## 3. Supabase nastavení (5 minut)

- Authentication → Providers → Email → zapnout **Leaked password protection**.
- Přejít na **Pro tarif** před spuštěním, jinak se projekt po týdnu nečinnosti zase uspí.

## 4. Zkontrolovat a zmergovat PR

Projít preview nasazení od Vercelu: vložit inzerát z mobilu, napsat sám sobě z druhého účtu zprávu s textem „zajistím si kurýra“, označit prodej, ohodnotit.

## 5. Úklid dat

Tři testovací inzeráty „Neklikni.cz“ (z 27. 3. 2026) skrýt, aby bazar nezačínal reklamou. Uživatel je smazat nemůže, takže SQL editor:

```sql
update listings set status = 'deleted' where title = 'Neklikni.cz';
```

## 6. Právo (nejdůležitější mimo kód)

`/podminky`, `/reklamace` a `/ochrana-soukromi` jsou **návrh**, ne posudek. Nech je projít advokátem před spuštěním. Zeptej se hlavně na:

1. Uchovávání zpráv a inzerátů 3 roky po zrušení účtu: je to přiměřené podle GDPR?
2. Povinnost on-line tržiště informovat, zda je prodávající podnikatel (zákon o ochraně spotřebitele). Na Férku zatím chybí políčko „prodávám jako podnikatel“. Dokud ho nemáme, buď podnikatele zakázat, nebo políčko doplnit (F2).
3. Postup při nahlášení a omezení účtu podle DSA (odůvodnění, odvolání).
4. Mimosoudní řešení sporů přes ČOI.

## 7. Aplikace do obchodů

Viz `docs/APLIKACE.md`. Bez vlastní domény a vývojářských účtů Google a Apple to nejde.

## 8. Grafika

- Logo a ikona aplikace od grafika (současné jsou provizorní).
- Rozhodnout barvy: dnes tyrkysová #00BFA6 + černá + limetková #CCFF00. Doporučuji tyrkysovou jako hlavní, černou na sekundární tlačítka a limetku jen na drobné akcenty, nebo ji vypustit.

## Co v F1 není (F2)

- Admin: fronta inzerátů ve stavu `review` a nahlášení z tabulky `reports`.
- Tlačítko „Zrušit účet“ v profilu (anonymizace, nutné i pro App Store).
- Políčko „prodávám jako podnikatel“ a označení v inzerátu.
- Push notifikace (PWA nebo Capacitor).
- Úprava inzerátu (dnes jde jen pozastavit nebo označit prodej).
- Odesílání nahlášení zpět do databáze Neklikni.
