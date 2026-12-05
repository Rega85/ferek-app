# Férek jako aplikace pro Google Play a App Store

## Doporučená cesta: jedna webová aplikace, dva obaly

Férek zůstane jedna Next.js aplikace na Vercelu. Pro obchody s aplikacemi ji zabalíme, ne přepisujeme.

| krok | co | stav |
| --- | --- | --- |
| 1 | PWA: manifest, ikony, instalace na plochu | hotovo (`app/manifest.ts`, `public/icon-*.png`) |
| 2 | Google Play přes TWA (Trusted Web Activity, nástroj Bubblewrap) | čeká na vlastní doménu |
| 3 | iOS a Android přes Capacitor s nativními push notifikacemi, fotoaparátem a polohou | čeká |

## Proč nestačí jen obal webu

Apple odmítá aplikace, které jsou jen web v rámečku. Aplikace musí přidat něco navíc. Pro Férek dávají smysl:

- **push notifikace** o nové zprávě (Capacitor Push Notifications + Firebase Cloud Messaging / APNs),
- **fotoaparát** přímo ve vložení inzerátu,
- **poloha** pro „Inzeráty kolem mě“.

Apple také vyžaduje, aby šel účet zrušit přímo v aplikaci. Férek obsah nemaže, takže zrušení účtu = anonymizace profilu (e-mail, telefon, jméno pryč), inzeráty a zprávy zůstanou 3 roky. Tlačítko „Zrušit účet“ je potřeba doplnit (F2).

## Co musí udělat Pavel

1. **Vlastní doména** (ferek.cz) napojená na Vercel. Bez ní nejde TWA ani ověření v obchodech.
2. **Vývojářské účty**: Google Play Console (jednorázový poplatek) a Apple Developer Program (roční poplatek). Zakládá se na PK Virgine, s.r.o. s D-U-N-S číslem firmy.
3. **Firebase projekt** pro push notifikace (Android i iOS).
4. **Mac s Xcode** nebo cloudová služba na build iOS (např. Codemagic, EAS), protože iOS aplikace se podepisuje na macOS.
5. **Zásady ochrany soukromí a podmínky** na veřejné adrese (už jsou: /ochrana-soukromi, /podminky).
6. **Logo** od grafika: současné ikony jsou provizorní „F“ na tyrkysové.

## Technický postup (pro vývojáře)

```bash
# Google Play (TWA)
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://ferek.cz/manifest.webmanifest
bubblewrap build
# + soubor public/.well-known/assetlinks.json s otiskem podpisového klíče

# Capacitor (iOS + Android)
npm i @capacitor/core @capacitor/cli @capacitor/push-notifications @capacitor/camera @capacitor/geolocation
npx cap init Férek cz.ferek.app --web-dir=out
# server.url v capacitor.config.ts = https://ferek.cz (aplikace načítá živý web)
npx cap add android && npx cap add ios
```

Push notifikace v aplikaci potřebují na serveru tabulku tokenů zařízení a odesílání přes FCM. Webové notifikace (PWA, iOS 16.4+) jdou přidat i bez obchodu, Next.js k tomu má návod v `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md`.
