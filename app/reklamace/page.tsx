import PageLayout from "@/components/PageLayout";

export const metadata = {
  title: "Reklamační řád – Férek",
  description: "Jak reklamovat zboží koupené přes Férek a jak reklamovat služby Férku.",
};

// POZOR: před zveřejněním nechat zkontrolovat advokátem (viz docs/PRO-PAVLA.md).
export default function ComplaintsPage() {
  return (
    <PageLayout title="Reklamační řád" subtitle="Verze 1.0 · platná od zveřejnění na ferek.cz">
      <p>
        Na Férku se reklamují dvě různé věci: <strong>zboží</strong>, které jste koupili od jiného uživatele, a
        <strong> služby Férku</strong>, například zaplacené topování. Zboží reklamujete u prodávajícího, služby Férku u nás.
      </p>

      <h2>A. Reklamace zboží</h2>
      <p>
        Férek zboží neprodává a není stranou kupní smlouvy. Za vady zboží proto odpovídá prodávající, který ho inzeroval.
      </p>

      <h3>Postup</h3>
      <ol>
        <li><strong>Prohlédněte si zboží hned při převzetí.</strong> Na vadu, kterou při předání vidíte, upozorněte na místě.</li>
        <li><strong>Napište prodávajícímu do chatu na Férku</strong>, jakmile vadu zjistíte. Popište ji a přiložte fotky (v chatu nebo e-mailem). Chat nejde smazat, slouží jako důkaz.</li>
        <li><strong>Domluvte se na řešení</strong>: oprava, výměna, sleva, nebo vrácení zboží a peněz.</li>
        <li><strong>Když se nedomluvíte</strong>, můžete prodávajícího nahlásit a obchod ohodnotit. Spor mezi vámi a prodávajícím rozhoduje soud, ne Férek. Na vyžádání vám poskytneme výpis konverzace.</li>
      </ol>

      <h3>Prodávající je soukromá osoba</h3>
      <p>
        Prodej mezi dvěma soukromými osobami se řídí občanským zákoníkem. Prodávající odpovídá za to, že zboží má
        vlastnosti, které popsal nebo které jsou obvyklé, a že nemá vady, o kterých nepsal. U použitého zboží neodpovídá
        za běžné opotřebení. Zákonná lhůta 14 dnů na vrácení zboží bez udání důvodu mezi soukromými osobami neplatí.
      </p>

      <h3>Prodávající je podnikatel</h3>
      <p>
        Pokud je prodávající v inzerátu označený jako podnikatel a vy nakupujete jako spotřebitel, máte práva spotřebitele:
        u smlouvy uzavřené na dálku můžete do 14 dnů od převzetí odstoupit bez udání důvodu a vady můžete reklamovat
        u nového zboží 24 měsíců od převzetí (u použitého může být lhůta zkrácena na 12 měsíců, pokud to bylo dohodnuto).
        Reklamaci vyřizuje podnikatel do 30 dnů.
      </p>

      <h3>Podvod</h3>
      <p>
        Když vám někdo neposlal zboží, poslal falešný platební odkaz nebo vylákal údaje z karty: okamžitě volejte svou banku
        a nechte zablokovat kartu, nahlaste uživatele na Férku a podejte trestní oznámení na Policii ČR. Telefon, účet
        a odkaz nahlaste i na <a href="https://www.neklikni.cz" target="_blank" rel="noopener noreferrer">Neklikni.cz</a>,
        aby varování dostali další lidé.
      </p>

      <h2>B. Reklamace služeb Férku</h2>
      <p>
        Pokud placená služba Férku neproběhla, jak měla (například topování se nezobrazilo), napište nám do 30 dnů na
        <a href="mailto:info@neklikni.cz"> info@neklikni.cz</a> s odkazem na inzerát a popisem problému. Reklamaci vyřídíme
        do 30 dnů od doručení. Když je oprávněná, službu poskytneme znovu, nebo vrátíme cenu.
      </p>
      <p>
        Nesouhlasíte-li s vyřízením a jste spotřebitel, můžete se obrátit na Českou obchodní inspekci
        (<a href="https://adr.coi.cz" target="_blank" rel="noopener noreferrer">adr.coi.cz</a>).
      </p>

      <h2>C. Rozhodnutí o obsahu a účtu</h2>
      <p>
        Pokud jsme skryli váš inzerát nebo omezili účet a nesouhlasíte, postupujte podle bodu 7
        <a href="/podminky"> obchodních podmínek</a>. Odpovíme do 30 dnů.
      </p>
    </PageLayout>
  );
}
