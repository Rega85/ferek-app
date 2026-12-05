import PageLayout from "@/components/PageLayout";

export const metadata = {
  title: "Ochrana soukromí – Férek",
  description: "Zásady ochrany osobních údajů (GDPR) služby Férek.",
};

export default function PrivacyPage() {
  return (
    <PageLayout title="Ochrana soukromí" subtitle="Verze 2.0 · platná od zveřejnění · PK Virgine, s.r.o.">
      <h2>1. Správce osobních údajů</h2>
      <p>
        Správcem osobních údajů je společnost <strong>PK Virgine, s.r.o.</strong>, 
        Korunní 2569/108, Vinohrady, 101 00 Praha, IČO: 21448507, DIČ: CZ21448507, 
        datová schránka: bty8mey.
      </p>

      <h2>2. Jaké údaje zpracováváme</h2>
      <p>Zpracováváme pouze údaje nezbytné pro provoz služby:</p>
      <ul>
        <li>E-mailová adresa (pro přihlášení a komunikaci)</li>
        <li>Jméno a telefonní číslo (pro účet prodejce a kontrolu proti podvodům)</li>
        <li>Fakturační údaje (při využití placených služeb)</li>
        <li>Záznamy o použití služby (inzeráty, zprávy v chatu, hodnocení, nahlášení)</li>
        <li>Přibližná poloha inzerátu (střed obce, zaokrouhleno na cca 1 km). Pokud zvolíte „Moje poloha“, prohlížeč nám předá souřadnice, které hned zaokrouhlíme</li>
      </ul>
      <p>
        Inzeráty, zprávy v chatu a hodnocení nejde smazat. Uchováváme je po dobu trvání účtu a 3 roky po jeho zrušení,
        abychom mohli řešit spory a podvody (oprávněný zájem, čl. 6 odst. 1 písm. f) GDPR). Prodané inzeráty zůstávají v archivu.
        
        Fotografie jsou veřejně dostupné. Nenahrávejte proto fotky, na kterých jsou jiní lidé nebo osobní doklady. 
        Text inzerátů a zpráv posíláme ke kontrole do databáze Neklikni.cz, kterou provozuje stejný správce
        (PK Virgine, s.r.o.). Neklikni z textu vytáhne telefony, účty, e-maily a odkazy a porovná je s hlášeními.
        Výsledek kontroly ukládáme u zprávy nebo inzerátu.
      </p>

      <h2>3. Účel zpracování</h2>
      <ul>
        <li>Poskytování a provoz služby Férek</li>
        <li>Kontrola kontaktních údajů v inzerátech a zprávách v databázi Neklikni.cz</li>
        <li>Správa uživatelského účtu</li>
        <li>Zpracování plateb a vystavení daňových dokladů</li>
        <li>Zákaznická podpora</li>
      </ul>

      <h2>4. Právní základ zpracování</h2>
      <p>
        Osobní údaje zpracováváme na základě plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR) 
        a oprávněného zájmu provozovatele (čl. 6 odst. 1 písm. f) GDPR). 
        Fakturační údaje zpracováváme na základě zákonné povinnosti.
      </p>

      <h2>5. Příjemci osobních údajů</h2>
      <p>Vaše údaje sdílíme pouze s důvěryhodnými zpracovateli nutnými pro provoz služby:</p>
      <ul>
        <li><strong>Supabase</strong> — autentizace, databáze a úložiště fotek (servery v EU)</li>
        <li><strong>Vercel</strong> — hosting aplikace (USA, Standard Contractual Clauses)</li>
        <li><strong>Google</strong> — mapy a převod názvu obce na souřadnice (USA, EU-US Data Privacy Framework)</li>
        <li><strong>Resend</strong> — rozesílání e-mailových upozornění na nové zprávy (USA, Standard Contractual Clauses)</li>
      </ul>

      <h2>6. Doba uchování dat</h2>
      <p>
        Osobní údaje uchováváme po dobu trvání uživatelského účtu a dále po dobu stanovenou 
        právními předpisy (zejména daňové doklady po dobu 10 let). Po zrušení účtu smažeme
        do 30 dnů údaje profilu (e-mail, telefon, jméno nahradíme označením „Zrušený účet“). Inzeráty, zprávy a hodnocení
        uchováme 3 roky kvůli řešení sporů a podvodů, pak je smažeme.
      </p>

      <h2>7. Vaše práva</h2>
      <p>V souladu s GDPR máte právo na:</p>
      <ul>
        <li>Přístup k vašim osobním údajům</li>
        <li>Opravu nepřesných údajů</li>
        <li>Výmaz údajů („právo být zapomenut“)</li>
        <li>Přenositelnost dat</li>
        <li>Námitku proti zpracování</li>
        <li>Podání stížnosti u Úřadu pro ochranu osobních údajů (<a href="https://uoou.cz" target="_blank" rel="noopener noreferrer">uoou.cz</a>)</li>
      </ul>
      <p>
        Svá práva můžete uplatnit prostřednictvím stránky <a href="/kontakt">Kontakt</a> 
        nebo na e-mailu <a href="mailto:info@neklikni.cz">info@neklikni.cz</a>.
      </p>

      <h2>8. Kontakt</h2>
      <p>
        PK Virgine, s.r.o.<br />
        Korunní 2569/108, Vinohrady, 101 00 Praha<br />
        IČO: 21448507<br />
        Datová schránka: bty8mey
      </p>
    </PageLayout>
  );
}
