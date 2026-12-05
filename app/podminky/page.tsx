import PageLayout from "@/components/PageLayout";

export const metadata = {
  title: "Obchodní podmínky – Férek",
  description: "Smlouva mezi uživatelem a provozovatelem Férku. Férek je zprostředkovatel, za zboží odpovídá prodávající.",
};

// POZOR: před zveřejněním nechat zkontrolovat advokátem (viz docs/PRO-PAVLA.md).
export default function TermsPage() {
  return (
    <PageLayout title="Obchodní podmínky" subtitle="Verze 2.0 · platná od zveřejnění na ferek.cz">
      <p>
        Tyto podmínky jsou smlouvou mezi vámi jako uživatelem a provozovatelem Férku. Registrací nebo vložením inzerátu
        s nimi souhlasíte. Nejdůležitější body na začátek:
      </p>
      <ul>
        <li><strong>Férek je zprostředkovatel.</strong> Kupní smlouvu uzavírá kupující přímo s prodávajícím. Férek není prodávající ani kupující.</li>
        <li><strong>Za zboží odpovídá vždy prodávající</strong>: za jeho stav, popis, vady, původ a za to, že ho smí prodat.</li>
        <li><strong>Inzeráty, zprávy a hodnocení se nemažou.</strong> Slouží jako důkaz, když se něco pokazí.</li>
        <li><strong>Kontrola přes Neklikni.cz je pomoc, ne záruka.</strong> Nezaručuje poctivost žádného uživatele.</li>
      </ul>

      <h2>1. Provozovatel</h2>
      <p>
        Službu Férek provozuje společnost <strong>PK Virgine, s.r.o.</strong>, se sídlem Korunní 2569/108, Vinohrady,
        101 00 Praha, IČO 21448507, DIČ CZ21448507, zapsaná v obchodním rejstříku vedeném Městským soudem v Praze
        pod sp. zn. C 401405/MSPH (dále „provozovatel“ nebo „Férek“).
      </p>

      <h2>2. Co Férek dělá a co ne</h2>
      <p>
        Férek je online tržiště a hostingová služba. Umožňuje uživatelům zveřejnit inzerát, najít zboží, domluvit se
        přes chat a po obchodu se navzájem ohodnotit.
      </p>
      <p>
        Férek zboží neprodává, nekupuje, neskladuje, nepřebírá ani nedoručuje a neinkasuje kupní cenu. Není stranou kupní
        smlouvy mezi uživateli a neodpovídá za její splnění. Podmínky obchodu (cena, způsob předání, platba) si domlouvá
        kupující s prodávajícím sami.
      </p>
      <p>
        Férek obsah inzerátů předem neschvaluje. Inzerát se zveřejní ihned a provozovatel ho může dodatečně zkontrolovat,
        skrýt nebo odstranit podle bodu 7.
      </p>

      <h2>3. Účet</h2>
      <ul>
        <li>Účet si může založit osoba starší 18 let. Mladší jen se souhlasem zákonného zástupce, který za ni odpovídá.</li>
        <li>Uvádějte pravdivé údaje. Jedna osoba smí mít jen jeden účet.</li>
        <li>Přístup k účtu chraňte. Za jednání ze svého účtu odpovídáte, pokud nedoložíte jeho zneužití třetí osobou.</li>
      </ul>

      <h2>4. Prodávající</h2>
      <p>Kdo vloží inzerát, prohlašuje a odpovídá za to, že:</p>
      <ul>
        <li>zboží vlastní nebo je oprávněn ho prodat a zboží není kradené, padělané ani zatížené právy třetích osob,</li>
        <li>popis a fotografie odpovídají skutečnému stavu zboží včetně všech vad, které zná,</li>
        <li>dodrží, co v inzerátu a v chatu slíbil,</li>
        <li>za zboží odpovídá kupujícímu podle občanského zákoníku, zejména za vady. Férek za vady zboží neodpovídá.</li>
      </ul>
      <p>
        <strong>Podnikatelé.</strong> Kdo prodává v rámci podnikání, musí to uvést v inzerátu a plnit povinnosti podnikatele
        vůči spotřebiteli, zejména poskytnout informace, umožnit odstoupení od smlouvy uzavřené na dálku do 14 dnů
        a vyřídit reklamaci. Tyto povinnosti nese podnikatel, ne Férek. Uživatel, který se jako podnikatel neoznačí,
        prohlašuje, že prodává jako soukromá osoba.
      </p>

      <h2>5. Kupující</h2>
      <ul>
        <li>Zboží si před koupí prohlédněte, nejlépe při osobním předání.</li>
        <li>Neposílejte peníze předem lidem, které neznáte, a neotevírejte odkazy na „kurýra“ nebo „platební bránu“ z chatu.</li>
        <li>Vady zboží reklamujete u prodávajícího, ne u Férku. Postup je v <a href="/reklamace">reklamačním řádu</a>.</li>
      </ul>

      <h2>6. Zakázané zboží a jednání</h2>
      <p>Na Férku je zakázáno nabízet:</p>
      <ul>
        <li>kradené zboží, padělky a napodobeniny značkového zboží,</li>
        <li>zbraně, střelivo, výbušniny, drogy, léky na předpis, tabák a alkohol nezletilým,</li>
        <li>živá zvířata v rozporu s předpisy na jejich ochranu,</li>
        <li>osobní údaje, účty, doklady a cokoli dalšího, co je nelegální nebo porušuje práva jiných.</li>
      </ul>
      <p>Dále je zakázáno:</p>
      <ul>
        <li>podvádět, posílat falešné platební odkazy, vyžadovat údaje z karty nebo kódy z SMS,</li>
        <li>obtěžovat, urážet a vyhrožovat,</li>
        <li>vkládat falešná hodnocení nebo hodnotit obchod, který neproběhl,</li>
        <li>obcházet kontroly Férku a zakládat si nové účty po zablokování.</li>
      </ul>

      <h2>7. Kontrola obsahu, nahlášení a omezení účtu</h2>
      <p>
        Telefony, účty, e-maily a odkazy v inzerátech a zprávách porovnáváme s databází hlášení Neklikni.cz a se seznamem
        rizikových e-shopů České obchodní inspekce. Zprávy v chatu navíc kontrolujeme na typické znaky podvodu. Když něco
        najdeme, zobrazíme varování, nebo inzerát skryjeme do ruční kontroly. Výsledek kontroly má informativní povahu.
      </p>
      <p>
        Každý inzerát, uživatele i zprávu můžete nahlásit tlačítkem <strong>Nahlásit</strong> nebo e-mailem. Nahlášení
        prověří člověk. Provozovatel může skrýt nebo odstranit obsah, který porušuje zákon nebo tyto podmínky, a dočasně
        nebo trvale omezit účet.
      </p>
      <p>
        O omezení vás informujeme e-mailem s odůvodněním. Proti rozhodnutí se můžete do 6 měsíců ohradit na kontaktech
        v bodě 14. Ohrazení posoudí jiný člověk než ten, kdo rozhodoval, a odpovíme do 30 dnů.
      </p>

      <h2>8. Uchovávání obsahu</h2>
      <p>
        Inzeráty, zprávy v chatu a hodnocení nejde smazat ani zpětně upravit. Prodaný inzerát zůstává v archivu. Obsah
        uchováváme po dobu trvání účtu a ještě 3 roky po jeho zrušení, abychom mohli řešit spory, podvody a žádosti
        orgánů činných v trestním řízení. Podrobnosti jsou v <a href="/ochrana-soukromi">zásadách ochrany osobních údajů</a>.
      </p>

      <h2>9. Hodnocení</h2>
      <p>
        Hodnotit se mohou jen kupující a prodávající, kteří spolu obchod skutečně uzavřeli: prodávající inzerát označí jako
        prodaný, vybere kupujícího z těch, se kterými si přes Férek psal, a kupující nákup potvrdí. Každý může obchod ohodnotit jednou (pozitivně,
        neutrálně nebo negativně) s komentářem. Hodnocený může jednou veřejně odpovědět. Hodnocení nejde změnit ani smazat.
        Provozovatel ho odstraní jen tehdy, když porušuje zákon nebo bod 6.
      </p>

      <h2>10. Poplatky</h2>
      <p>
        Vložení inzerátu, nákup, prodej, chat a hodnocení jsou zdarma. Placené doplňkové služby (například topování
        inzerátu) budou mít cenu uvedenou předem a platí se před jejich poskytnutím. Reklamace placených služeb Férku
        se řídí <a href="/reklamace">reklamačním řádem</a>.
      </p>

      <h2>11. Odpovědnost provozovatele</h2>
      <p>
        Férek neodpovídá za zboží, jeho vady, za splnění kupní smlouvy ani za jednání uživatelů. Neodpovídá ani za škodu
        vzniklou tím, že kontrola přes Neklikni.cz podvod nezachytila, nebo naopak upozornila na poctivého uživatele.
        Provozovatel odpovídá za škodu, kterou způsobí úmyslně nebo z hrubé nedbalosti, a v dalších případech, kdy
        odpovědnost nelze zákonem vyloučit.
      </p>
      <p>
        Férek se snaží, aby služba běžela bez výpadků, ale nezaručuje její nepřetržitou dostupnost.
      </p>

      <h2>12. Ukončení</h2>
      <p>
        Účet můžete kdykoli zrušit e-mailem z adresy, se kterou jste registrovaní. Provozovatel může smlouvu vypovědět
        s výpovědní dobou 30 dnů, a bez výpovědní doby při závažném porušení bodu 6.
      </p>

      <h2>13. Změny podmínek</h2>
      <p>
        O změně podmínek vás informujeme e-mailem nebo v aplikaci nejméně 15 dnů předem. Pokud se změnou nesouhlasíte,
        můžete účet zrušit. Pokud službu po účinnosti změny dál používáte, platí nové podmínky.
      </p>

      <h2>14. Kontakt a řešení sporů</h2>
      <p>
        PK Virgine, s.r.o., Korunní 2569/108, 101 00 Praha · datová schránka bty8mey ·
        e-mail <a href="mailto:info@neklikni.cz">info@neklikni.cz</a>. Tento kontakt slouží i jako jednotné kontaktní místo
        pro orgány a uživatele podle nařízení o digitálních službách (DSA). Komunikujeme česky.
      </p>
      <p>
        Podmínky se řídí právem České republiky. Spotřebitel může spor s provozovatelem řešit mimosoudně u České
        obchodní inspekce (<a href="https://adr.coi.cz" target="_blank" rel="noopener noreferrer">adr.coi.cz</a>).
        Spory mezi kupujícím a prodávajícím Férek nerozhoduje.
      </p>
    </PageLayout>
  );
}
