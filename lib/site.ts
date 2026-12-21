import { formatEur, formatPln, priceById, priceCategories, priceItems, PRICING_UPDATED_DATE, PRICING_UPDATED_ISO_DATE } from "./pricing";
import { OPERATOR } from "./operator";
import { clinicCredentials, credentialsPublished } from "./credentials";
import { legalPages } from "./legal-content";
import { RATINGS_CHECKED_DATE, clinicProfiles } from "./clinic-profiles";
import { CLINIC_TIME_ZONE_NOTE, hoursSummary, languagesSummary, openingHours, serviceLanguages } from "./clinic-hours";

const clinicOpenDays = openingHours.filter((row) => row.opens).reduce((sum, row) => sum + row.schema.length, 0);
const clinicHoursPerDay = Math.max(...openingHours.map((row) => (row.opens && row.closes ? Number.parseInt(row.closes) - Number.parseInt(row.opens) : 0)));
const pctOf = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const priceOf = (id: string) => priceById(id).eur;
const costPct = (partId: string, wholeId: string) => pctOf(priceOf(partId), priceOf(wholeId));
const diffPct = (higherId: string, lowerId: string) => pctOf(priceOf(higherId) - priceOf(lowerId), priceOf(lowerId));
const categoryShare = (id: string) => pctOf(priceCategories.find((category) => category.id === id)!.ids.length, priceItems.length);

export const SITE_NAME = "Zęby w Turcji";
const FALLBACK_SITE_URL = "https://leczeniezebowwturcji.pl";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || FALLBACK_SITE_URL).replace(/\/+$/, "");
export const PUBLISHED_ISO_DATE = "2026-09-18";
export const UPDATED_ISO_DATE = "2026-09-19";
/** Date of the last change to the home page text itself (hero copy, sections); feeds its sitemap lastmod. */
export const HOME_UPDATED_ISO_DATE = "2026-11-01";
export const PUBLISHED_DATE = "18 września 2026";
export const UPDATED_DATE = "19 września 2026";

export type ContentSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  cards?: { title: string; text: string }[];
  table?: { headers: string[]; rows: string[][] };
};

export type PageContent = {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  answer: string;
  answerTitle?: string;
  sections: ContentSection[];
  faq?: { question: string; answer: string }[];
  sources?: { label: string; href: string }[];
  /** On the form page it is the button label. On every other page it only switches the hero button on and is never shown. */
  ctaLabel?: string;
  /** Text of the two on-page assessment buttons (hero and closing); defaults to PRIMARY_CTA ("Otrzymaj bezpłatną wycenę"). */
  ctaText?: string;
  ctaEvent?: string;
  /** Overrides the hero button destination only. Always set ctaText with it so the label names the new destination (scripts/verify-cta.mjs enforces this). */
  ctaHref?: string;
  schemaType?: "MedicalWebPage" | "WebPage" | "ContactPage";
  noindex?: boolean;
  form?: boolean;
  lastUpdated?: string;
  published?: string;
};

const nhsAbroad = { label: "NHS: lista kontrolna leczenia za granicą (Treatment abroad checklist)", href: "https://www.nhs.uk/using-the-nhs/healthcare-abroad/going-abroad-for-treatment/treatment-abroad-checklist/" };
const trustpilotProfile = clinicProfiles.find((profile) => profile.key === "trustpilot")!;
const googleProfile = clinicProfiles.find((profile) => profile.key === "google-maps")!;

export const pages: Record<string, PageContent> = {
  koszt: {
    lastUpdated: "2026-12-21",
    slug: "koszt",
    title: "Zęby w Turcji: cena i koszt 2026, cennik kliniki w EUR i PLN",
    description: "Ile kosztują zęby w Turcji? Cennik kliniki w Antalyi: korony, licówki, implanty i leczenie kanałowe w EUR i PLN oraz co doliczyć do ceny leczenia.",
    eyebrow: "Koszt leczenia",
    h1: "Zęby w Turcji: cena i koszt leczenia w 2026",
    lead: "Zacznij od pisemnej oferty kliniki. Osobno policz każdy wyjazd i wydatki po powrocie. Cennik Akdeniz Dental na tej stronie jest przykładem stawek jednej kliniki.",
    answerTitle: "Ile kosztują zęby w Turcji?",
    answer: `W cenniku Akdeniz Dental korona cyrkonowa kosztuje ${formatEur(priceById("zirconia-crown").eur)}, licówka kompozytowa ${formatEur(priceById("composite-veneer").eur)}, a implant Aiser ${formatEur(priceById("aiser").eur)}. Koszt całego leczenia zależy od planu lekarza; do ceny doliczasz podróż, nocleg i kontrole po powrocie.`,
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Co doliczyć do ceny leczenia", paragraphs: ["Ta strona dotyczy cen leczenia. Szczegółowy budżet lotów, noclegów, transferów i drugiego pobytu opisujemy w poradniku o budżecie wyjazdu (link w źródłach na dole strony)."], table: { headers: ["Część budżetu","Co uwzględnić"], rows: [["Leczenie","Pozycje z pisemnej wyceny oraz możliwe dopłaty po badaniu."],["Podróż i nocleg","Lot, noclegi i transfer na każdą wizytę. Odejmij pozycje wliczone w ofertę."],["Druga wizyta","Osobno policz drugi lot i pobyt, jeśli plan przewiduje powrót do kliniki."],["Opieka po powrocie","Ustal miejsce kontroli oraz odpowiedzialność za koszty dodatkowej wizyty."]] } },
      { title: "Koszt: jeden ząb, kilka koron, implant, cała szczęka", paragraphs: ["Każdy z tych przypadków liczy się inaczej. Poniżej wskazujemy pozycję cennika i to, co trzeba doliczyć; sum nie podajemy tam, gdzie zależą od planu lekarza."], table: { headers: ["Potrzeba", "Pozycja cennika (EUR)", "Co zwykle trzeba doliczyć"], rows: [
        ["Jeden ząb (korona)", `korona cyrkonowa ${formatEur(priceById("zirconia-crown").eur)}`, "leczenie kanałowe, wkład lub odbudowa zęba, jeśli plan je przewiduje"],
        ["Kilka koron", `cena jednej korony × liczba zębów`, "etap przygotowania zębów i ewentualne leczenie dodatkowe"],
        ["Implant", `Aiser lub Medentika ${formatEur(priceById("aiser").eur)}, Straumann ${formatEur(priceById("straumann").eur)}`, "łącznik i korona na implancie (osobne pozycje), a przy ubytku kości zabiegi dodatkowe"],
        ["Cała szczęka", "brak jednej ceny: zależy od wariantu leczenia", "liczba implantów, odbudowa tymczasowa i docelowa; zobacz stronę o całej szczęce"]
      ]}},
      { title: "Implanty w Turcji: cena 2026, zakres i na co uważać", paragraphs: [
        `W cenniku kliniki z ${PRICING_UPDATED_DATE} implant Aiser lub Medentika kosztuje ${formatEur(priceOf("aiser"))} (około ${formatPln(priceOf("aiser"))}), a implant Straumann ${formatEur(priceOf("straumann"))} (około ${formatPln(priceOf("straumann"))}), czyli o ${diffPct("straumann", "aiser")} więcej. Sam implant to jednak tylko jedna pozycja: żeby odtworzyć ząb, potrzebna jest jeszcze korona. Z koroną cyrkonową (${formatEur(priceOf("zirconia-crown"))}) suma wynosi ${formatEur(priceOf("aiser") + priceOf("zirconia-crown"))} (około ${formatPln(priceOf("aiser") + priceOf("zirconia-crown"))}) dla implantu Aiser lub Medentika i ${formatEur(priceOf("straumann") + priceOf("zirconia-crown"))} (około ${formatPln(priceOf("straumann") + priceOf("zirconia-crown"))}) dla Straumann. Pozycje dodatkowe pojawiają się tylko wtedy, gdy lekarz uzna je za potrzebne po badaniu.`,
        `Najczęstsze pozycje dodatkowe przy implantach to odbudowa kości (${formatEur(priceOf("bone-graft"))}, ${costPct("bone-graft", "aiser")} ceny implantu Aiser), podniesienie dna zatoki (${formatEur(priceOf("sinus-lift"))}, ${costPct("sinus-lift", "aiser")}) i membrana (${formatEur(priceOf("membrane"))}, ${costPct("membrane", "aiser")}). Sedacja kosztuje ${formatEur(priceOf("sedation"))}, a znieczulenie ogólne ${formatEur(priceOf("general-anesthesia"))}. Cennik nie określa, które z tych pozycji dotyczą Twojego przypadku, dlatego pełny koszt poznasz dopiero z pisemnego planu po badaniu.`
      ], table: { headers: ["Pozycja cennika", "Cena EUR", "Około PLN", "Kiedy się pojawia"], rows: [
        ["Implant Aiser lub Medentika", formatEur(priceOf("aiser")), formatPln(priceOf("aiser")), "podstawowa pozycja implantu"],
        ["Implant Straumann (Szwajcaria)", formatEur(priceOf("straumann")), formatPln(priceOf("straumann")), "podstawowa pozycja implantu, inny system"],
        ["Korona cyrkonowa", formatEur(priceOf("zirconia-crown")), formatPln(priceOf("zirconia-crown")), "odbudowa na implancie, jeśli plan ją przewiduje"],
        ["Odbudowa kości", formatEur(priceOf("bone-graft")), formatPln(priceOf("bone-graft")), "tylko przy ubytku kości"],
        ["Podniesienie dna zatoki", formatEur(priceOf("sinus-lift")), formatPln(priceOf("sinus-lift")), "tylko przy implantach w górnym łuku, gdy lekarz je zaleci"],
        ["Membrana", formatEur(priceOf("membrane")), formatPln(priceOf("membrane")), "przy zabiegach odbudowy kości"],
        ["Implant jarzmowy (zygoma)", formatEur(priceOf("zygoma")), formatPln(priceOf("zygoma")), "w rozległych brakach kostnych, decyzja lekarza"]
      ]}},
      { title: "Implanty w Turcji a Polska: jak porównać cenę, ryzyko i opiekę po powrocie", paragraphs: [
        "Nie podajemy cen implantów z Polski, bo nie mamy zweryfikowanego i datowanego źródła. Porównanie ma sens tylko dla tego samego zakresu: system implantu, łącznik, korona, diagnostyka, ewentualna odbudowa kości, kontrole i możliwa korekta. Poproś o pisemne wyceny tego samego zakresu z obu stron i zsumuj także podróż, nocleg i drugi pobyt, jeśli plan go wymaga.",
        "Ryzyko w leczeniu implantologicznym nie wynika z kraju, tylko z kwalifikacji, planu i opieki po zabiegu. Przed wpłatą ustal na piśmie, jaki system implantu zostanie użyty, kto prowadzi leczenie, jak wygląda kontrola po powrocie, kto odpowiada za problem i jakie dokumenty otrzymasz z zastosowanymi materiałami. Informacje z cennika nie są kwalifikacją do zabiegu, o której decyduje lekarz po badaniu."
      ]},
      { title: "Cała szczęka i All-on-4: dlaczego nie ma jednej ceny", paragraphs: ["Dla całej szczęki i All-on-4 nie publikujemy łącznej kwoty, bo zależy ona od wariantu leczenia, liczby implantów, odbudowy tymczasowej i docelowej oraz zabiegów dodatkowych. Pisemna oferta powinna wskazywać zakres, wyłączenia, datę i termin ważności. Szczegóły znajdziesz na stronach o All-on-4 i o całej szczęce."] },
      { title: "Co powinno znaleźć się w wycenie", cards: [
        { title: "Zakres kliniczny", text: "Rozpoznanie, proponowane leczenie, liczba zębów lub implantów oraz możliwe alternatywy." },
        { title: "Materiały i systemy", text: "Rodzaj odbudowy, marka systemu implantologicznego i elementy protetyczne, jeśli dotyczą planu." },
        { title: "Etapy i wizyty", text: "Co wydarzy się podczas każdej wizyty i które elementy są czasowe, a które ostateczne." },
        { title: "Co jeszcze może kosztować?", text: "Lot, pobyt, transfery, badania i opieka po powrocie powinny być opisane osobno." }
      ]},
      { title: "Dlaczego dwie wyceny mogą się różnić", paragraphs: ["Sama liczba koron lub implantów nie wystarcza do porównania ofert. Różnice mogą wynikać z diagnostyki, przygotowania jamy ustnej, rodzaju pracy protetycznej, konieczności leczenia zachowawczego albo warunków kostnych."], bullets: ["porównuj ten sam zakres leczenia, a nie tylko cenę końcową", "sprawdź, czy wycena obejmuje elementy tymczasowe i ostateczne", "zapytaj, co stanie się, gdy plan zmieni się po badaniu na miejscu", "ustal zasady kontroli i opieki po powrocie do Polski"] },
      { title: "Jak porównać dwie wyceny leczenia", paragraphs: ["Wpisz dane z obu ofert obok siebie. Jeżeli którejś informacji brakuje, poproś o jej uzupełnienie na piśmie przed wpłatą zaliczki."], table: { headers: ["Element porównania", "Co powinno być podane", "Dlaczego ma znaczenie"], rows: [
        ["Rozpoznanie i zakres", "które zęby, jaki problem i proponowane leczenie", "bez tego dwie oferty mogą dotyczyć innego zakresu"],
        ["Liczba i rodzaj odbudów", "implanty, łączniki, korony, mosty, licówki lub proteza", "sama liczba „zębów” nie opisuje planu"],
        ["Materiały i systemy", "producent implantu, rodzaj ceramiki i pracy protetycznej", "wpływają na możliwość serwisu i porównywalność ofert"],
        ["Prace tymczasowe", "czy są w cenie i na jak długo są planowane", "rozwiązanie tymczasowe nie jest pracą docelową"],
        ["Etapy i wizyty", "liczba pobytów, kontroli i przewidywany porządek leczenia", "wpływają na koszt podróży i urlopu"],
        ["Leczenie dodatkowe", "ekstrakcje, leczenie kanałowe, odbudowa kości i diagnostyka", "mogą istotnie zmienić kwotę po badaniu"],
        ["Pobyt i transport", "hotel, transfery, loty i warunki pakietu", "nie należy zakładać, że są automatycznie wliczone"],
        ["Opieka po powrocie", "kontakt, kontrole, korekty i sytuacje nagłe", "określa realną ciągłość opieki"],
        ["Gwarancja i reklamacje", "zakres, wyłączenia, terminy i koszty ponownego wyjazdu", "samo słowo „gwarancja” nie opisuje odpowiedzialności"],
        ["Cena końcowa", "waluta, zakres, warunki zmiany i termin ważności", "pozwala porównać pełny koszt, a nie kwotę reklamową"]
      ]}},
      { title: "Jak czytać ceny w EUR i PLN", paragraphs: ["Ceny w euro pochodzą z cennika kliniki przekazanego do publikacji 30 września 2026. Kwoty w złotych są orientacyjnym przeliczeniem po kursie 1 EUR = 4,37 PLN z 30.09.2026, 09:11 UTC. Kurs nie jest aktualizowany automatycznie i może różnić się od kursu stosowanego przy płatności.", "Kwoty dotyczą nazwanych pozycji. W indywidualnej wycenie należy potwierdzić jednostkę rozliczenia, liczbę zabiegów, zakres materiałów oraz elementy wliczone i dodatkowo płatne. Lista nie podaje jednej ceny całego wyjazdu ani pakietu pełnej odbudowy."] },
      { title: "Od czego zależy cena różnych rodzajów leczenia?", table: { headers: ["Potrzeba", "Właściwa strona", "Co ustala cenę"], rows: [
        ["Brak pojedynczego zęba lub kilku zębów", "Implanty", "diagnostyka, liczba implantów, odbudowa protetyczna"],
        ["Zmiana kształtu lub koloru uśmiechu", "Licówki", "materiał, liczba zębów, stan szkliwa i zgryzu"],
        ["Rozległe braki lub zniszczenie uzębienia", "Cała szczęka", "wariant leczenia, liczba etapów, odbudowa tymczasowa i docelowa"],
        ["Bezzębie i kwalifikacja do stałej odbudowy", "All-on-4", "diagnostyka, warunki anatomiczne, system implantów i rodzaj pracy"]
      ]}},
      { title: "Porównanie cen pozycji w procentach", paragraphs: [
        `Różnice między pozycjami cennika kliniki z ${PRICING_UPDATED_DATE} łatwiej ocenić w procentach niż w kwotach. Implant Straumann (${formatEur(priceOf("straumann"))}) kosztuje o ${diffPct("straumann", "aiser")} więcej niż implant Aiser (${formatEur(priceOf("aiser"))}), czyli Aiser jest o ${pctOf(priceOf("straumann") - priceOf("aiser"), priceOf("straumann"))} tańszy. Implant Medentika kosztuje tyle samo co Aiser. Sam implant to jednak tylko część planu: odbudowa kości (${formatEur(priceOf("bone-graft"))}) to ${costPct("bone-graft", "aiser")} ceny implantu Aiser, a podniesienie dna zatoki (${formatEur(priceOf("sinus-lift"))}) to ${costPct("sinus-lift", "aiser")} tej ceny. Oba zabiegi razem dodają ${pctOf(priceOf("bone-graft") + priceOf("sinus-lift"), priceOf("aiser"))} ceny implantu, ale tylko wtedy, gdy lekarz uzna je za potrzebne.`,
        `Wśród odbudów estetycznych odbudowa E-max (${formatEur(priceOf("emax"))}) kosztuje o ${diffPct("emax", "composite-veneer")} więcej niż licówka kompozytowa (${formatEur(priceOf("composite-veneer"))}), a korona cyrkonowa (${formatEur(priceOf("zirconia-crown"))}) jest o ${pctOf(priceOf("emax") - priceOf("zirconia-crown"), priceOf("emax"))} tańsza od E-max. Pozycja „Veneer kuron” (${formatEur(priceOf("veneer-crown"))}) kosztuje o ${diffPct("veneer-crown", "composite-veneer")} więcej niż licówka kompozytowa. Suma implantu Straumann z jedną koroną cyrkonową (${formatEur(priceOf("straumann") + priceOf("zirconia-crown"))}) jest o ${pctOf(priceOf("straumann") - priceOf("aiser"), priceOf("aiser") + priceOf("zirconia-crown"))} wyższa niż suma implantu Aiser z jedną koroną (${formatEur(priceOf("aiser") + priceOf("zirconia-crown"))}). Porównanie dotyczy kwot z cennika, nie jakości ani wskazań do leczenia.`,
        `W zabiegach dodatkowych sedacja (${formatEur(priceOf("sedation"))}) kosztuje o ${pctOf(priceOf("general-anesthesia") - priceOf("sedation"), priceOf("general-anesthesia"))} mniej niż znieczulenie ogólne (${formatEur(priceOf("general-anesthesia"))}), a powtórne leczenie kanałowe (${formatEur(priceOf("retreatment"))}) o ${diffPct("retreatment", "root-canal")} więcej niż leczenie kanałowe zęba jednokorzeniowego (${formatEur(priceOf("root-canal"))}). Skomplikowane usunięcie zęba (${formatEur(priceOf("complicated-extraction"))}) jest o ${diffPct("complicated-extraction", "extraction")} droższe od zwykłej ekstrakcji (${formatEur(priceOf("extraction"))}). Implant jarzmowy (${formatEur(priceOf("zygoma"))}) kosztuje o ${diffPct("zygoma", "straumann")} więcej niż implant Straumann. O wyborze zabiegu i metody znieczulenia decyduje lekarz po badaniu, a nie różnica w cenie.`
      ]},
      { title: "Jak rozkłada się cennik kliniki", paragraphs: [
        `Cennik liczy ${priceItems.length} pozycji. Największa kategoria, implanty i chirurgia, to ${categoryShare("implanty-chirurgia")} pozycji, korony, licówki i odbudowy to ${categoryShare("korony-licowki")}, leczenie zębów i dziąseł ${categoryShare("leczenie-dziasel")}, higiena i estetyka ${categoryShare("higiena-estetyka")}, a sedacja i znieczulenie ${categoryShare("znieczulenie")}. Procenty zaokrąglono do pełnych liczb, więc ich suma może odbiegać od 100%.`,
        `Pozycje do ${formatEur(100)} włącznie to ${pctOf(priceItems.filter((item) => item.eur <= 100).length, priceItems.length)} cennika (${priceItems.filter((item) => item.eur <= 100).length} z ${priceItems.length}), a pozycje od ${formatEur(1000)} w górę to ${pctOf(priceItems.filter((item) => item.eur >= 1000).length, priceItems.length)} (${priceItems.filter((item) => item.eur >= 1000).length} z ${priceItems.length}). Pozycja najdroższa (${formatEur(Math.max(...priceItems.map((item) => item.eur)))}) kosztuje ${(Math.max(...priceItems.map((item) => item.eur)) / Math.min(...priceItems.map((item) => item.eur))).toFixed(1).replace(".", ",")} raza więcej niż najtańsza (${formatEur(Math.min(...priceItems.map((item) => item.eur)))}), dlatego o koszcie całego leczenia decyduje zakres planu, a nie jedna kwota.`
      ]},
      { title: "Zaliczka i warunki płatności", paragraphs: ["Przed wpłatą ustal na piśmie, czy płacisz zaliczkę, czy zadatek. Według UOKiK zaliczka jest wpłaconą wcześniej częścią ceny i podlega zwrotowi, gdy rezygnujesz z usługi, a zadatek w razie rezygnacji konsumenta może zostać zatrzymany przez wykonawcę. Zaliczka i zadatek nie mogą odpowiadać 100 proc. wynagrodzenia za usługę.", "Zapytaj także, na jaki zakres leczenia lub etap przeznaczona jest wpłata i kiedy można ją odzyskać po zmianie planu po badaniu klinicznym."] },
      { title: "Czy w Turcji opłaca się robić zęby? Turcja czy Polska", paragraphs: ["Odpowiedź zależy od całkowitego kosztu i ryzyka, a nie od ceny samego zabiegu. Cena pozycji w Turcji to tylko część rachunku.", "Porównanie z leczeniem w Polsce powinno obejmować po obu stronach: leczenie i diagnostykę, przejazdy i nocleg, liczbę wizyt i ewentualny drugi wyjazd, kontrole oraz koszt możliwej korekty. Niższa cena nie przesądza o tym, że dana opcja jest odpowiednia klinicznie.", "Nie publikujemy cen leczenia w Polsce ani procentu oszczędności, bo nie mamy zweryfikowanego źródła takich danych. Poproś o pisemne wyceny w Polsce i w Turcji dla tego samego zakresu leczenia i porównaj całość. Sposób liczenia budżetu wyjazdu opisuje poradnik o całkowitym koszcie."] }
    ],
    faq: [
      { question: "Czy na stronie jest aktualny cennik?", answer: `Tak. Publikujemy ${priceItems.length} pozycji z cennika kliniki przekazanego 30.09.2026, w EUR i orientacyjnie w PLN. Data cennika i kurs przeliczenia są widoczne przy tabeli. Indywidualna oferta określa pełny zakres leczenia.` },
      { question: "Ile wynosi suma ceny implantu i korony cyrkonowej w cenniku kliniki?", answer: `Implant Aiser lub Medentika (${formatEur(priceOf("aiser"))}) z jedną koroną cyrkonową (${formatEur(priceOf("zirconia-crown"))}) to ${formatEur(priceOf("aiser") + priceOf("zirconia-crown"))}, około ${formatPln(priceOf("aiser") + priceOf("zirconia-crown"))}. Z implantem Straumann (${formatEur(priceOf("straumann"))}) suma wynosi ${formatEur(priceOf("straumann") + priceOf("zirconia-crown"))}, około ${formatPln(priceOf("straumann") + priceOf("zirconia-crown"))}. To suma arytmetyczna dwóch pozycji, bez diagnostyki i zabiegów dodatkowych.` },
      { question: "Czy implant Straumann jest dwa razy droższy od Aiser?", answer: `Według cennika tak: Straumann kosztuje ${formatEur(priceOf("straumann"))}, a Aiser ${formatEur(priceOf("aiser"))}, czyli o ${diffPct("straumann", "aiser")} więcej. Cena nie mówi, który system jest właściwy w Twoim przypadku, bo wybór ustala lekarz po badaniu i diagnostyce.` },
      { question: "Czy wystarczy wiadomość, żeby otrzymać wycenę?", answer: "Wstępna ocena może pomóc określić możliwy zakres, ale ostateczny plan wymaga dokumentacji i oceny klinicznej przez uprawnionego lekarza dentystę." },
      { question: "Czy cena obejmuje hotel i transfer?", answer: "Nie można tego zakładać. Każda oferta powinna jednoznacznie wskazywać, które elementy są wliczone, a które pacjent organizuje i opłaca oddzielnie." },
      { question: "Czy w Turcji opłaca się robić zęby?", answer: "Zależy od całkowitego kosztu i ryzyka, a nie od ceny samego zabiegu. Zsumuj leczenie, podróż, nocleg, kontrole i możliwą korektę zamiast porównywać wyłącznie ceny zabiegów." },
      { question: "Ile kosztują zęby w Turcji, a ile w Polsce?", answer: "Ceny kliniki w Turcji podajemy w tabeli w EUR i orientacyjnie w PLN, z datą cennika. Cen leczenia w Polsce nie publikujemy bez źródła, dlatego porównuj pisemne wyceny tego samego zakresu razem z kosztami podróży i kontroli." },
      { question: "W jakim kraju najtaniej leczyć zęby?", answer: "Nie prowadzimy rankingu krajów, bo nie mamy porównywalnych, zweryfikowanych danych cenowych. Sama niska cena nie wystarcza jako kryterium: sprawdź lekarza, plan, zakres ceny i opiekę po leczeniu." },
      { question: "Ile kosztuje leczenie kanałowe w Turcji?", answer: `Cennik kliniki podaje leczenie kanałowe zęba jednokorzeniowego za ${formatEur(priceById("root-canal").eur)} (około ${formatPln(priceById("root-canal").eur)}), a powtórne leczenie (retreatment) za ${formatEur(priceById("retreatment").eur)}. Zęby wielokorzeniowe, korona i wkład wymagają osobnego potwierdzenia w ofercie.` },
      { question: "Ile kosztuje wybielanie zębów w Turcji?", answer: `Wybielanie zębów kosztuje w cenniku kliniki ${formatEur(priceById("bleaching").eur)} (około ${formatPln(priceById("bleaching").eur)}). Metodę i zakres zabiegu ustal w pisemnej ofercie, bo cennik ich nie opisuje.` },
      { question: "Ile kosztuje wypełnienie zęba w Turcji?", answer: `Wypełnienie kompozytowe kosztuje w cenniku kliniki ${formatEur(priceById("composite-filling").eur)} (około ${formatPln(priceById("composite-filling").eur)}). Cena dotyczy pozycji z cennika; liczbę i rodzaj wypełnień ustala lekarz po badaniu.` },
      { question: "Ile kosztuje sedacja lub znieczulenie ogólne u dentysty w Turcji?", answer: `Cennik kliniki podaje sedację za ${formatEur(priceById("sedation").eur)} (około ${formatPln(priceById("sedation").eur)}) i znieczulenie ogólne za ${formatEur(priceById("general-anesthesia").eur)} (około ${formatPln(priceById("general-anesthesia").eur)}). To osobne pozycje; o tym, czy są potrzebne i które wybrać, decyduje lekarz po ocenie stanu zdrowia.` },
      { question: "Ile kosztuje podniesienie dna zatoki i odbudowa kości?", answer: `Podniesienie dna zatoki (sinus lift) kosztuje w cenniku ${formatEur(priceById("sinus-lift").eur)} (około ${formatPln(priceById("sinus-lift").eur)}), a odbudowa kości (bone graft) ${formatEur(priceById("bone-graft").eur)} (około ${formatPln(priceById("bone-graft").eur)}). To pozycje dodatkowe do leczenia implantologicznego, a ich potrzebę ocenia lekarz.` },
      { question: "Ile kosztuje usunięcie zęba lub ósemki w Turcji?", answer: `Cennik kliniki podaje skomplikowane usunięcie zęba za ${formatEur(priceById("complicated-extraction").eur)} (około ${formatPln(priceById("complicated-extraction").eur)}). Zwykłe usunięcie nie jest osobną pozycją, a to, czy dana ósemka jest przypadkiem skomplikowanym, ocenia lekarz po badaniu.` },
      { question: "Ile kosztuje higienizacja i leczenie dziąseł w Turcji?", answer: `Cennik kliniki podaje higienizację całej jamy ustnej za ${formatEur(priceById("full-mouth-cleaning").eur)} (około ${formatPln(priceById("full-mouth-cleaning").eur)}), kiretaż periodontologiczny (jeden łuk) za ${formatEur(priceById("curettage").eur)} (około ${formatPln(priceById("curettage").eur)}) i gingiwektomię za ${formatEur(priceById("gingivectomy").eur)} (około ${formatPln(priceById("gingivectomy").eur)}). Zakres leczenia dziąseł ustala lekarz po badaniu.` }
    ],
    sources: [
      { label: "UOKiK: Zadatek czy zaliczka? Porady UOKiK", href: "https://archiwum.uokik.gov.pl/aktualnosci.php?news_id=11145" },
      { label: "FDA (USA): implanty dentystyczne, elementy systemu i odbudowa protetyczna", href: "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know" },
      { label: "NHS (UK): lista kontrolna leczenia za granicą", href: "https://www.nhs.uk/using-the-nhs/healthcare-abroad/going-abroad-for-treatment/treatment-abroad-checklist/" },
      { label: "American Dental Association: korony zębowe", href: "https://www.mouthhealthy.org/all-topics-a-z/crowns" },
      { label: "Wikipedia: Dental implant (implant zębowy)", href: "https://en.wikipedia.org/wiki/Dental_implant" },
      { label: "Dane cennika kliniki (CSV i JSON) z datą i kursem", href: "/dane/cennik-kliniki" },
      { label: "Budżet wyjazdu na leczenie zębów do Turcji: loty, nocleg, transfery", href: "/poradniki/calkowity-koszt-wyjazdu" },
      { label: "Wikipedia: Crown (dentistry) (korona zębowa)", href: "https://en.wikipedia.org/wiki/Crown_%28dentistry%29" },
      { label: "Survival rates of axial and tilted implants in the rehabilitation of edentulous jaws using the All-on-four™ concept: A systematic review (PMC)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8061444/" }
    ],
    ctaLabel: "Poproś o indywidualną wycenę", ctaText: "Poproś o indywidualną wycenę leczenia", ctaEvent: "cost_page_cta"
  },
  "korony-cyrkonowe": {
    slug: "korony-cyrkonowe", published: PRICING_UPDATED_ISO_DATE, lastUpdated: PRICING_UPDATED_ISO_DATE,
    title: "Korony cyrkonowe w Antalyi: cena 150 EUR, zakres i wycena",
    description: "Korona cyrkonowa w Antalyi: 150 EUR, około 656 PLN. Sprawdź zakres ceny, przykładowe sumy, różnicę między koroną a licówką i pytania przed wyceną.",
    eyebrow: "Korony i protetyka", h1: "Korony cyrkonowe w Turcji: cena i zakres leczenia",
    lead: "W cenniku kliniki korona cyrkonowa kosztuje 150 EUR, czyli orientacyjnie 656 PLN przy kursie 4,37. Cena pozycji nie określa całego planu leczenia. Przed decyzją potwierdź liczbę koron, ich zastosowanie i usługi wliczone w wycenę.",
    answerTitle: "Ile kosztują korony cyrkonowe w Antalyi?",
    answer: "W cenniku kliniki korona cyrkonowa kosztuje 150 EUR, czyli orientacyjnie 656 PLN przy kursie 4,37. Korona jest odbudową obejmującą ząb; może też stanowić część odbudowy na implancie. Korona cyrkonowa i licówka to różne pozycje. Wybór odbudowy powinien wynikać z oceny lekarza, a nie wyłącznie ceny lub oczekiwanego koloru uśmiechu.",
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Korona, licówka czy korona na implancie?", table: { headers: ["Odbudowa", "Co oznacza", "Co ustalić przed wyceną"], rows: [
        ["Korona na własnym zębie", "Odbudowa obejmująca ząb, rozważana m.in. przy jego osłabieniu lub uszkodzeniu.", "Rokowanie zęba, zakres przygotowania i ewentualne leczenie przed koroną."],
        ["Licówka", "Odbudowa głównie przedniej powierzchni zęba; ma inny zakres niż korona.", "Dlaczego ta metoda jest proponowana i jakie są alternatywy."],
        ["Korona na implancie", "Część protetyczna oparta na implancie, z elementem łączącym.", "Czy podana cena obejmuje odbudowę na konkretnym systemie oraz łącznik."]
      ]}},
      { title: "Co ustalić o materiale i przygotowaniu", bullets: ["dokładny rodzaj korony cyrkonowej i sposób jej wykonania", "które zęby wymagają odbudowy i dlaczego", "zakres przygotowania zębów i możliwe alternatywy", "czy wkład, leczenie kanałowe lub korona tymczasowa są potrzebne i dodatkowo płatne", "jak uzgadniane są kolor, kształt, zgryz i ewentualne korekty"] },
      { title: "Jak porównać oferty na kilka koron", paragraphs: ["Porównuj tę samą liczbę i rodzaj koron oraz te same etapy. Zapytaj, czy oferta obejmuje przygotowanie, prace tymczasowe, wykonanie i osadzenie koron, a także kontrole. Większa liczba koron nie jest automatycznie właściwym planem leczenia.", "Sama cena 150 EUR nie potwierdza liczby wizyt, długości pobytu, gwarancji ani ceny wszystkich usług. Te informacje powinny być zawarte w indywidualnym planie i pisemnej ofercie."] },
      { title: "Kontrole i opieka po powrocie", paragraphs: ["Przed wyjazdem ustal, kto prowadzi kontrolę, jak zgłosić problem i jakie są warunki korekty. Poproś o dokumentację zastosowanych materiałów oraz wskazówki dotyczące higieny. Nie zakładaj, że ponowna podróż, naprawa lub wymiana są automatycznie bezpłatne."] }
    ],
    faq: [
      { question: "Ile kosztuje korona cyrkonowa w Turcji?", answer: `Pozycja w cenniku kosztuje ${formatEur(150)}, około ${formatPln(150)} przy kursie 1 EUR = 4,37 PLN z 30.09.2026. Jednostkę rozliczenia i zakres należy potwierdzić w indywidualnej ofercie.` },
      { question: "Czy 150 EUR obejmuje całe leczenie zęba?", answer: "Cennik tego nie potwierdza. Diagnostyka, przygotowanie, ewentualne leczenie kanałowe, wkład i prace tymczasowe wymagają określenia w planie oraz wycenie." },
      { question: "Czy korona cyrkonowa jest licówką?", answer: "Nie. Korona obejmuje ząb, a licówka odbudowuje głównie jego przednią powierzchnię. Nazwa materiału E-max ani pozycja „Veneer kuron” nie określają jednoznacznie zakresu odbudowy; zapytaj klinikę o dokładny opis." },
      { question: "Czy ta cena dotyczy korony na implancie?", answer: "Lista nie potwierdza zastosowania tej pozycji na implancie ani włączenia łącznika. Potrzebne jest potwierdzenie systemu implantologicznego, rodzaju odbudowy i ceny wszystkich elementów." },
      { question: "Czy można od razu wybrać pakiet 10 lub 20 koron?", answer: "Liczbę koron ustala lekarz po ocenie zębów i alternatyw. Mnożenie ceny pozycji pokazuje jedynie sumę arytmetyczną, nie kwalifikację ani potwierdzoną cenę pakietu." }
    ],
    sources: [
      { label: "American Dental Association: korony zębowe", href: "https://www.mouthhealthy.org/all-topics-a-z/crowns" },
      { label: "American Dental Association: licówki", href: "https://www.mouthhealthy.org/all-topics-a-z/veneers" },
      { label: "FDA: implant, łącznik i odbudowa protetyczna", href: "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know" }
    ],
    ctaLabel: "Zapytaj o zakres wyceny koron", ctaEvent: "zirconia_crown_cta"
  },
  implanty: {
    lastUpdated: "2026-12-21",
    slug: "implanty",
    title: `Implanty zębów w Turcji: cena 2026 od ${formatEur(priceById("aiser").eur)}, cennik i zakres`,
    description: `Implanty w Turcji: cena implantu Aiser lub Medentika ${formatEur(priceById("aiser").eur)}, Straumann ${formatEur(priceById("straumann").eur)}. Co obejmuje wycena: łącznik, korona, diagnostyka i wizyty.`,
    eyebrow: "Leczenie implantologiczne", h1: "Implanty zębów w Turcji: cena i co obejmuje wycena",
    lead: "Dwie oferty implantów mogą obejmować różne elementy. Rozpisz każdą na te same pozycje, zanim porównasz kwoty.",
    answer: `W cenniku kliniki implant Aiser lub Medentika kosztuje ${formatEur(priceById("aiser").eur)}, a Straumann ${formatEur(priceById("straumann").eur)}. To cena samego implantu: łącznik, korona i diagnostyka mogą być liczone osobno. Pełną cenę poznasz z planu lekarza po badaniu i obrazowaniu.`,
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Porównanie ofert implantologicznych krok po kroku", table: { headers: ["Pozycja","Co sprawdzić w ofercie na jeden ząb"], rows: [["Implant","Sprawdź, czy cena dotyczy samego implantu i czy oferta wymienia jego markę i model."],["Łącznik (abutment)","Ustal, czy jest wliczony w cenę, wyceniony osobno czy jeszcze nieokreślony."],["Korona na implancie","Sprawdź materiał, cenę i to, czy oferta obejmuje pracę tymczasową."],["Badania i dodatkowe wizyty","Zapisz koszty poza wyceną i sprawdź, ile pobytów przewiduje plan."]] } },
      { title: "Jak planuje się leczenie implantologiczne?", cards: [
        { title: "1. Badania i dokumentacja", text: "Wywiad, zdjęcia i badania obrazowe pomagają przygotować wstępną ocenę." },
        { title: "2. Kwalifikacja", text: "Lekarz ocenia warunki miejscowe, ryzyka oraz możliwe alternatywy." },
        { title: "3. Etap chirurgiczny", text: "Zakres ustala lekarz po potwierdzeniu planu i świadomej zgodzie pacjenta." },
        { title: "4. Odbudowa", text: "Korona, most lub większa praca protetyczna są planowane jako odrębna część leczenia." }
      ]},
      { title: "Co sprawdzić przed wyborem oferty", bullets: ["imię, nazwisko i uprawnienia lekarza prowadzącego", "markę oraz pełną specyfikację systemu implantologicznego", "rodzaj pracy tymczasowej i ostatecznej", "plan kontroli, higieny i opieki po powrocie", "pisemne zasady dotyczące korekt i reklamacji"] },
      { title: "Implant nie jest jedyną możliwością", paragraphs: ["W zależności od sytuacji klinicznej alternatywą może być most, proteza lub inne postępowanie. Strona nie kwalifikuje do leczenia i nie zastępuje konsultacji z lekarzem dentystą."] }
    ],
    faq: [
      { question: "Ile kosztuje implant zęba w Turcji?", answer: `Implant Aiser lub Medentika: ${formatEur(450)} (około ${formatPln(450)}); implant Straumann: ${formatEur(900)} (około ${formatPln(900)}). Cennik nie potwierdza automatycznie włączenia korony, łącznika, diagnostyki ani dodatkowych zabiegów; pełny zakres określa indywidualna wycena.` },
      { question: "Ile kosztuje implant z koroną w Turcji?", answer: `Sumę policzysz z pozycji cennika: implant Aiser ${formatEur(priceById("aiser").eur)} plus korona cyrkonowa ${formatEur(priceById("zirconia-crown").eur)} to ${formatEur(priceById("aiser").eur + priceById("zirconia-crown").eur)}. Łącznik, diagnostyka i zabiegi dodatkowe (np. odbudowa kości) zależą od planu i mogą zwiększyć koszt.` },
      { question: "Czy implanty wymagają dwóch wyjazdów?", answer: "Nie da się tego potwierdzić bez planu leczenia. Liczba etapów i wizyt zależy od sytuacji klinicznej oraz rodzaju odbudowy." },
      { question: "Czy każdy może mieć implant?", answer: "Nie. Kwalifikację przeprowadza lekarz po ocenie stanu jamy ustnej, warunków anatomicznych, zdrowia ogólnego i czynników ryzyka." }
    ],
    sources: [{ label: "American Dental Association: informacje dla pacjentów o implantach", href: "https://www.mouthhealthy.org/all-topics-a-z/implants" }, { label: "FDA: elementy systemu implantologicznego", href: "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know" }],
    ctaLabel: "Skonsultuj możliwość leczenia implantologicznego", ctaText: "Poproś o wycenę implantu z odbudową", ctaEvent: "implant_cta"
  },
  licowki: {
    lastUpdated: PRICING_UPDATED_ISO_DATE,
    slug: "licowki",
    title: `Licówki w Turcji: cena 2026, licówka kompozytowa ${formatEur(priceById("composite-veneer").eur)}`,
    description: `Licówki w Turcji: cena licówki kompozytowej ${formatEur(priceById("composite-veneer").eur)}, E-max ${formatEur(priceById("emax").eur)}. Licówki a korony, kwalifikacja, przygotowanie zębów i pytania przed leczeniem.`,
    eyebrow: "Stomatologia estetyczna", h1: "Licówki w Turcji: cena i kwalifikacja",
    lead: "Licówki mogą zmieniać wygląd przedniej powierzchni zębów. Decyzja powinna uwzględniać stan szkliwa, zgryz, zdrowie dziąseł i rozwiązania mniej inwazyjne.",
    answer: "Licówki nie są uniwersalnym sposobem na każdy problem estetyczny. Przed leczeniem potrzebna jest diagnoza, omówienie zakresu preparacji zębów, materiału oraz oczekiwanego efektu.",
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Pytania, które warto zadać", bullets: ["dlaczego w tym przypadku proponowane są licówki", "czy są dostępne mniej inwazyjne alternatywy", "które zęby wymagają leczenia, a które jedynie zmiany estetycznej", "jaki materiał zostanie użyty i jak wygląda plan koloru oraz kształtu", "jak będzie chroniony zgryz i jak planowane są kontrole"] },
      { title: "Cena licówek w Turcji", paragraphs: [`Licówka kompozytowa kosztuje ${formatEur(130)} (około ${formatPln(130)}). W cenniku występują też E-max za ${formatEur(225)} i pozycja „Veneer kuron” za ${formatEur(400)}; dokładny rodzaj tych odbudów należy potwierdzić z kliniką. Wycenę trzeba dopasować do liczby zębów, materiału, przygotowania oraz ewentualnego wcześniejszego leczenia.`] },
      { title: "Licówka, korona czy bonding", cards: [
        { title: "Licówka", text: "Odbudowuje głównie widoczną powierzchnię zęba. Wymaga indywidualnej kwalifikacji." },
        { title: "Korona", text: "Obejmuje większą część zęba i ma inne wskazania niż licówka." },
        { title: "Bonding", text: "Odbudowa kompozytowa może być rozważana w wybranych sytuacjach, ale nie jest odpowiednikiem licówki ceramicznej." }
      ]}
    ],
    faq: [
      { question: "Czy licówki wymagają szlifowania zębów?", answer: "Zakres przygotowania zależy od rodzaju licówki i sytuacji klinicznej. Powinien zostać omówiony przed wyrażeniem zgody na leczenie." },
      { question: "Ile licówek potrzeba?", answer: "Nie ma jednej prawidłowej liczby. Decydują warunki kliniczne, linia uśmiechu i uzgodniony plan estetyczny." },
      { question: "Czy efekt można zagwarantować?", answer: "Nie należy obiecywać konkretnego rezultatu bez diagnozy i planowania. Warto uzgodnić projekt uśmiechu, kolor, proporcje i ograniczenia leczenia." }
    ],
    sources: [{ label: "American Dental Association: informacje dla pacjentów o licówkach", href: "https://www.mouthhealthy.org/all-topics-a-z/veneers" }],
    ctaLabel: "Poproś o ocenę estetyczną", ctaEvent: "licowki_cta"
  },
  "cala-szczeka": {
    lastUpdated: "2026-10-02",
    slug: "cala-szczeka", title: "Cała szczęka w Turcji – ceny i odbudowa",
    description: "Ile kosztuje cała szczęka w Turcji? Opcje odbudowy: implanty, korony, All-on-4, All-on-6 i zachowanie własnych zębów. Cena zależy od indywidualnego planu.",
    eyebrow: "Pełna rekonstrukcja", h1: "Zęby w Turcji na całą szczękę",
    lead: "„Cała szczęka” to opis potrzeby pacjenta, a nie nazwa jednego zabiegu. W zależności od stanu zębów i kości plan może dotyczyć zachowania własnych zębów, implantów albo odbudowy protetycznej.",
    answer: "Nie wybieraj All-on-4, All-on-6, koron ani pojedynczych implantów wyłącznie na podstawie ceny. Najpierw trzeba ustalić, które zęby można zachować i jaki cel funkcjonalny ma leczenie.",
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Możliwe rozwiązania", table: { headers: ["Sytuacja", "Możliwy kierunek", "Co wymaga oceny"], rows: [
        ["Własne zęby możliwe do zachowania", "leczenie i odbudowy na zębach", "stan tkanek, zgryz, rokowanie każdego zęba"],
        ["Pojedyncze lub odcinkowe braki", "implanty, mosty lub rozwiązania ruchome", "warunki kostne i rozmieszczenie braków"],
        ["Bezzębie lub zęby bez rokowania", "pełnołukowa odbudowa implantoprotetyczna", "kwalifikacja, liczba implantów, rodzaj pracy"],
        ["Cel głównie estetyczny", "leczenie zachowawcze, ortodoncja, licówki lub korony", "zdrowie zębów i stopień ingerencji"]
      ]}},
      { title: "All-on-4 i All-on-6 nie są synonimami", paragraphs: ["Nazwy odnoszą się do różnych koncepcji podparcia pełnołukowej odbudowy implantoprotetycznej. Liczba implantów nie powinna być wybierana jako pakiet marketingowy. Decyzja należy do lekarza po diagnostyce i ocenie obciążeń."] },
      { title: "Co mówi piśmiennictwo o All-on-4", paragraphs: ["Koncepcja All-on-4 jest opisywana w przeglądach systematycznych, które analizują przeżywalność implantów osiowych i pochylonych stosowanych w odbudowie pełnołukowej u pacjentów z bezzębiem. Wyniki dotyczą badanych grup i protokołów. Nie są obietnicą rezultatu dla konkretnego pacjenta i nie zastępują kwalifikacji lekarskiej."] },
      { title: "Jak przygotować się do rozmowy z lekarzem", paragraphs: ["Poniższa tabela nie kwalifikuje do zabiegu. Pomaga ustalić, jakie pytanie powinno zostać wyjaśnione przez lekarza przed porównywaniem metod i cen."], table: { headers: ["Sytuacja wyjściowa", "Pierwsze pytanie kliniczne", "Właściwy następny krok"], rows: [
        ["Własne zęby nadal są obecne", "które zęby mają dobre rokowanie i mogą zostać zachowane?", "plan zachowawczy lub protetyczny przed rozmową o usuwaniu zębów"],
        ["Brakuje pojedynczych zębów", "czy uzupełnienie powinno być oparte na implancie, moście czy rozwiązaniu ruchomym?", "konsultacja dotycząca implantów i alternatyw"],
        ["Brakuje większości zębów", "czy problem dotyczy jednego odcinka, całego łuku czy obu łuków?", "pełna diagnostyka funkcji, kości i rokowania pozostałych zębów"],
        ["Pacjent nie ma zębów", "jaki typ odbudowy stałej lub ruchomej jest możliwy?", "porównanie rozwiązań, a nie wybór liczby implantów z reklamy"],
        ["Główny cel jest estetyczny", "czy problem można rozwiązać mniej inwazyjnie?", "ocena zgryzu, szkliwa, dziąseł i alternatyw dla koron"],
        ["Rozważane jest All-on-4", "czy warunki anatomiczne i protetyczne uzasadniają tę koncepcję?", "osobna kwalifikacja do All-on-4 po diagnostyce"]
      ]}},
      { title: "Jak przygotować się do wstępnej oceny", bullets: ["opisz, które zęby sprawiają problem i jakie leczenie było wykonywane wcześniej", "przygotuj aktualne badania obrazowe, jeśli je posiadasz", "podaj przyjmowane leki i istotne informacje zdrowotne bez publikowania ich w kanałach marketingowych", "poproś o warianty planu, zakres etapów oraz koszty dodatkowe"] }
    ],
    faq: [
      { question: "Ile kosztuje cała szczęka w Turcji?", answer: "Nie istnieje jedna cena dla „całej szczęki”, ponieważ to określenie obejmuje różne problemy i metody leczenia. Najpierw potrzebny jest zakres kliniczny." },
      { question: "Czy wszystkie zęby trzeba usuwać?", answer: "Nie można tego zakładać. Każdy ząb powinien zostać oceniony, a powód ewentualnego usunięcia jasno wyjaśniony." },
      { question: "Czy All-on-6 jest zawsze lepsze niż All-on-4?", answer: "Nie. Większa liczba implantów sama w sobie nie przesądza o lepszym wyniku. Wybór zależy od diagnostyki i planu protetycznego." }
    ],
    sources: [{ label: "Survival rates of axial and tilted implants in the rehabilitation of edentulous jaws using the All-on-four™ concept: A systematic review (PMC)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8061444/" }],
    ctaLabel: "Skonsultuj pełną odbudowę uzębienia", ctaText: "Zapytaj o plan odbudowy całej szczęki", ctaEvent: "full_mouth_cta"
  },
  "all-on-4": {
    lastUpdated: "2026-10-02",
    slug: "all-on-4", title: "All-on-4 w Turcji – kwalifikacja, etapy i cena",
    description: "All-on-4 w Turcji: czym jest pełnołukowa odbudowa na czterech implantach, jak wygląda kwalifikacja i co powinien zawierać plan.",
    eyebrow: "Pełnołukowa odbudowa", h1: "All-on-4 w Turcji",
    lead: "All-on-4 to koncepcja pełnołukowej odbudowy protetycznej opartej na czterech implantach. Nie jest automatycznym rozwiązaniem dla każdej osoby z brakami zębowymi.",
    answer: "Najważniejsza jest kwalifikacja do leczenia, a nie sama nazwa pakietu. Plan powinien określać diagnostykę, system implantologiczny, rodzaj pracy tymczasowej i ostatecznej oraz opiekę po leczeniu.",
    schemaType: "MedicalWebPage",
    sections: [
      { title: "Co wymaga indywidualnej oceny", bullets: ["stan kości i tkanek miękkich", "stan pozostałych zębów i powód ich ewentualnego usunięcia", "zgryz, obciążenia i nawyki", "choroby ogólne, leki i czynniki ryzyka", "możliwość utrzymania higieny odbudowy"] },
      { title: "Nie porównuj wyłącznie ceny pakietu", paragraphs: ["Dwie oferty All-on-4 mogą obejmować inne systemy implantów, materiały, diagnostykę, odbudowy tymczasowe i docelowe. Poproś o rozpisanie wszystkich elementów oraz procedury na wypadek zmiany planu po badaniu klinicznym."] },
      { title: "Co mówi piśmiennictwo naukowe", paragraphs: ["Koncepcja All-on-4 jest przedmiotem przeglądów systematycznych, które oceniają przeżywalność implantów osiowych i pochylonych w odbudowie pełnołukowej u pacjentów z bezzębiem. Wyniki dotyczą badanych grup i ustalonych protokołów, nie są obietnicą rezultatu dla konkretnego pacjenta i nie zastępują indywidualnej kwalifikacji."] },
      { title: "Alternatywy", paragraphs: ["W zależności od przypadku lekarz może omówić inne rozwiązania implantoprotetyczne lub ruchome. All-on-4 nie powinno być przedstawiane jako jedyna możliwość przed diagnostyką."] }
    ],
    faq: [
      { question: "Czy All-on-4 oznacza zęby w jeden dzień?", answer: "Nie należy utożsamiać nazwy metody z gwarancją konkretnego harmonogramu. Możliwość zastosowania odbudowy tymczasowej i czas leczenia zależą od kwalifikacji." },
      { question: "Ile kosztuje All-on-4 w Turcji?", answer: "Przekazany cennik podaje ceny poszczególnych implantów i procedur, ale nie zawiera ceny kompletnego pakietu All-on-4. Koszt pełnego leczenia wymaga ustalenia systemu implantów, pracy tymczasowej i docelowej, diagnostyki oraz liczby etapów." },
      { question: "Czy All-on-4 i cała szczęka to to samo?", answer: "Nie. „Cała szczęka” opisuje problem lub zakres leczenia, a All-on-4 jest jedną z możliwych koncepcji pełnołukowej odbudowy." }
    ],
    sources: [{ label: "Survival rates of axial and tilted implants in the rehabilitation of edentulous jaws using the All-on-four™ concept: A systematic review (PMC)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8061444/" }],
    ctaLabel: "Zapytaj o kwalifikację do All-on-4", ctaEvent: "all_on_4_cta"
  },
  opinie: {
    slug: "opinie", title: `Akdeniz Dental Clinic opinie: Google ${googleProfile.rating}/5 (${googleProfile.reviewCount} ocen), po polsku`,
    description: `Opinie o Akdeniz Dental Clinic w Antalyi: Google ${googleProfile.rating}/5 (${googleProfile.reviewCount} ocen), Trustpilot ${trustpilotProfile.rating}/5. Opinie po polsku, jak je sprawdzić i bezpłatna wstępna wycena.`,
    eyebrow: "Opinie i doświadczenia", h1: "Akdeniz Dental Clinic Antalya: opinie pacjentów",
    lead: "Opinie pomagają poznać organizację wyjazdu i komunikację, ale nie potwierdzają kwalifikacji medycznej ani jakości leczenia w Twoim przypadku.",
    answerTitle: "Jak czytać opinie o klinice?",
    answer: "Nie prowadzimy forum ani nie publikujemy opinii, których autentyczności nie możemy potwierdzić. Na tej stronie pokazujemy, jak weryfikować doświadczenia pacjentów i które informacje sprawdzić niezależnie przed wyborem kliniki.",
    sections: [
      { title: "Na co zwrócić uwagę w opinii", bullets: ["opisuje konkretny zakres leczenia i etapy, a nie tylko ogólne wrażenie", "rozróżnia opiekę organizacyjną od oceny medycznej", "nie obiecuje identycznego rezultatu każdej osobie", "pokazuje datę i kontekst doświadczenia", "może zostać powiązana z rzeczywistym źródłem bez naruszania prywatności"] },
      { title: "Czerwone flagi w opiniach", cards: [
        { title: "Same superlatywy", text: "Brak szczegółów, powtarzalne sformułowania i identyczny styl wielu recenzji." },
        { title: "Obietnice medyczne", text: "Zapewnienie o zerowym ryzyku, bezbolesności lub dożywotnim efekcie." },
        { title: "Brak źródła", text: "Zrzuty ekranu bez daty, profilu i możliwości sprawdzenia kontekstu." },
        { title: "Presja sprzedażowa", text: "Opinia połączona z ograniczoną czasowo ofertą lub nakłanianiem do szybkiej wpłaty." }
      ]},
      { title: "Jak porównywać źródła opinii", bullets: ["sprawdź kilka niezależnych serwisów, a nie jeden profil wskazany przez organizatora", "zwróć uwagę na rozkład ocen i daty, nie tylko na średnią", "przeczytaj także oceny negatywne i odpowiedzi kliniki na nie", "sprawdź, czy serwis informuje, czy i jak weryfikuje autentyczność opinii", "szukaj opisów konkretnego leczenia, kosztów dodatkowych i kontaktu po powrocie"] },
      { title: "Oceny Akdeniz Dental: dane z datą odczytu", paragraphs: ["Poniżej zestawiono publiczne oceny kliniki Akdeniz Dental z dwóch serwisów, odczytane przez operatora tego serwisu. Pochodzą od użytkowników tych platform, zmieniają się w czasie i nie są weryfikowane przez nas ani oznaczone jako dane strukturalne. Serwis prowadzi spółka, która prowadzi tę klinikę, więc sprawdź oba profile samodzielnie."], table: { headers: ["Źródło", "Ocena", "Liczba opinii", "Odczyt"], rows: [[trustpilotProfile.label, `${trustpilotProfile.rating}/5`, trustpilotProfile.reviewCount, RATINGS_CHECKED_DATE], [googleProfile.label, `${googleProfile.rating}/5`, googleProfile.reviewCount, RATINGS_CHECKED_DATE]] } },
      { title: "Opinie o implantach i odbudowie: czego szukać", bullets: ["opis etapów: badanie, wszczepienie, okres gojenia, odbudowa protetyczna", "informacja, ile wyjazdów lub wizyt było potrzebnych i ile czasu minęło między etapami", "wzmianka o kontroli przed wyjazdem i kontakcie po powrocie do Polski", "dopłaty i zmiany planu po badaniu opisane wprost", "data wizyty, żeby odróżnić doświadczenie sprzed lat od aktualnego"] },
      { title: "Opinie w świetle prawa konsumenckiego", paragraphs: ["Według UOKiK przedsiębiorca udostępniający opinie konsumentów powinien poinformować, czy i jak weryfikuje ich autentyczność oraz czy pokazuje także oceny negatywne. Nie może sugerować, że opinie pochodzą od osób, które skorzystały z usługi, jeśli tego nie sprawdzał. Tworzenie i publikowanie fałszywych opinii jest zakazane.", "Dla pacjenta wynika z tego prosty test: opinia bez źródła, daty i możliwości weryfikacji nie powinna decydować o wyborze kliniki."] },
      { title: "Co sprawdzić poza opiniami", paragraphs: ["Poproś o dane operatora, nazwę kliniki, lekarza prowadzącego, pisemny plan leczenia, zasady opieki po powrocie i procedurę reklamacyjną. Zobacz również poradnik wyboru kliniki oraz zasady oceny zdjęć przed i po."] }
    ],
    faq: [
      { question: "Czy ta strona jest forum pacjentów?", answer: "Nie. Serwis nie prowadzi niezależnego forum ani społeczności pacjentów." },
      { question: "Czy publikujecie prawdziwe opinie?", answer: "Nie publikujemy opinii, dopóki nie będzie można zweryfikować ich autentyczności, zgody na publikację i relacji komercyjnej." },
      { question: "Jak sprawdzić opinie o klinice?", answer: "Warto porównać wiele źródeł, sprawdzić profil opiniującego, daty, odpowiedzi kliniki oraz informacje o lekarzach i podmiocie leczniczym." },
      { question: "Jakie są opinie o tureckich zębach i klinikach w Turcji?", answer: "Opinie o leczeniu w Turcji mogą się znacznie różnić i pochodzą z wielu źródeł: portali z ocenami, map, mediów społecznościowych i nagrań wideo. Pojedyncza opinia ani średnia ocena nie przesądza o jakości leczenia, dlatego porównuj źródła, daty, odpowiedzi kliniki i konkretne informacje o leczeniu." },
      { question: "Jakie są opinie o Akdeniz Dental w Antalyi?", answer: `Na Trustpilot klinika Akdeniz Dental ma ocenę ${trustpilotProfile.rating}/5 (${trustpilotProfile.reviewCount} opinii), a w Mapach Google ${googleProfile.rating}/5 (${googleProfile.reviewCount} opinii), według odczytu z ${RATINGS_CHECKED_DATE}. Oceny zmieniają się w czasie i pochodzą od użytkowników tych platform. Operator serwisu prowadzi tę klinikę, więc sprawdź profile samodzielnie.` }
    ],
    sources: [{ label: "UOKiK: fałszywe opinie (Fake opinions? Stop!)", href: "https://uokik.gov.pl/en/fake-opinions-stop" }, { label: "Trustpilot: profil Akdeniz Dental Clinic (odczyt operatora)", href: trustpilotProfile.href }, { label: "Mapy Google: Antalya Akdeniz Dental Clinic (odczyt operatora)", href: googleProfile.href }],
    lastUpdated: "2026-12-21",
    ctaLabel: "Poproś o wstępną ocenę", ctaEvent: "opinie_cta"
  },
  "przed-i-po": {
    lastUpdated: "2026-12-21",
    slug: "przed-i-po", title: "Zęby w Turcji przed i po: zdjęcia pacjentów i ocena efektów",
    description: "Zęby w Turcji przed i po: jak odpowiedzialnie oceniać zdjęcia, czego nie pokazują i o co zapytać, zanim zdecydujesz się na leczenie w Antalyi.",
    eyebrow: "Efekty leczenia", h1: "Zęby w Turcji przed i po",
    lead: "Zdjęcia mogą pokazać zmianę estetyczną, ale nie pokazują pełnej diagnozy, funkcji zgryzu, trwałości ani przebiegu leczenia.",
    answerTitle: "Jak czytać zdjęcia przed i po?",
    answer: "Galeria pokazuje zmiany wyglądu uśmiechu. Same zdjęcia nie potwierdzają diagnozy, metody ani czasu leczenia, dlatego nie przypisujemy im niepotwierdzonych szczegółów.",
    sections: [
      { title: "Jak czytać materiał przed i po", bullets: ["sprawdź, czy zdjęcia wykonano w podobnym świetle i ustawieniu", "zapytaj, jaki dokładnie zakres leczenia przedstawiono", "odróżnij efekt tymczasowy od ostatecznej odbudowy", "nie oceniaj zdrowia tkanek wyłącznie na podstawie fotografii", "pamiętaj, że indywidualny wynik może być inny"] },
      { title: "Czego zdjęcie nie wyjaśnia", cards: [
        { title: "Diagnoza", text: "Nie pokazuje całej dokumentacji ani powodów wyboru leczenia." },
        { title: "Funkcja", text: "Nie pozwala ocenić zgryzu, komfortu żucia ani wymowy." },
        { title: "Czas", text: "Efekt bez daty kontroli nie mówi, jak odbudowa zachowuje się po leczeniu." },
        { title: "Ryzyko", text: "Fotografia nie informuje o ograniczeniach, powikłaniach i alternatywach." }
      ]},
      { title: "Standard publikacji przypadków", paragraphs: ["Dodatkowe informacje kliniczne zostaną przypisane do przypadku dopiero po potwierdzeniu zakresu leczenia i dat. Każdy rezultat jest indywidualny, a materiały stockowe nie są przedstawiane jako pacjenci kliniki."] }
    ],
    faq: [
      { question: "Dlaczego nie podajecie rodzaju leczenia pod zdjęciami?", answer: "Same zdjęcia nie dostarczają wystarczających informacji, by rzetelnie podać diagnozę, metodę, liczbę odbudowanych zębów lub czas leczenia. Nie uzupełniamy tych informacji domysłami." },
      { question: "Skąd pochodzą zdjęcia przed i po w galerii?", answer: "Zdjęcia pochodzą z profilu kliniki Akdeniz Dental w Antalyi na Instagramie. Operator serwisu potwierdził, że pokazują pacjentów kliniki, którzy zgodzili się na ich publikację. Pod zdjęciami nie dopisujemy diagnozy ani metody, jeśli nie możemy ich potwierdzić w dokumentacji." },
      { question: "Czy zdjęcie wystarczy do wyboru kliniki?", answer: "Nie. Powinno być tylko jednym z elementów oceny obok kwalifikacji lekarzy, planu leczenia, dokumentacji i opieki po zabiegu." }
    ],
    ctaLabel: "Poproś o wstępną ocenę", ctaText: "Zapytaj o możliwości leczenia w Twoim przypadku", ctaEvent: "before_after_hero_cta", ctaHref: "/kontakt?lead_source=OGZ-PL&cta_location=before_after_hero&page_path=%2Fprzed-i-po"
  },
  antalya: {
    slug: "antalya", title: "Zęby w Turcji – Antalya: leczenie, plan wizyt i wyjazdu",
    description: "Zęby w Turcji w Antalyi: plan leczenia i wizyt, dokumentacja, ubezpieczenie, umowa i zaliczka, godziny kliniki oraz opieka po powrocie do Polski.",
    eyebrow: "Kierunek: Antalya", h1: "Leczenie zębów w Antalyi",
    lead: "Podróż do Antalyi warto zaplanować wokół wizyt i zaleceń lekarza. Zwiedzanie powinno zejść na dalszy plan, jeśli wymaga tego leczenie.",
    answerTitle: "Jak wygląda leczenie zębów w Antalyi?",
    answer: "Przed rezerwacją lotu z Polski ustal wstępny plan leczenia, możliwą liczbę wizyt i zasady kontaktu po powrocie. Plan może się zmienić po badaniu w Antalyi.",
    sections: [
      { title: "Etapy leczenia w Antalyi: od kontaktu do kontroli", paragraphs: ["Liczba wizyt, długość pobytu i zakres opieki zależą od indywidualnego planu. Nie zakładaj, że leczenie zakończy się podczas jednego wyjazdu."], table: { headers: ["Etap", "Co się dzieje", "Co ustalić na piśmie"], rows: [
        ["1. Kontakt i dokumentacja", "Opisujesz potrzeby i przekazujesz dokumentację bezpiecznym kanałem", "Kto prowadzi kontakt i jakie dokumenty są potrzebne"],
        ["2. Badanie i plan", "Lekarz bada pacjenta i potwierdza lub zmienia wstępny plan", "Zakres, alternatywy, koszt i elementy, które mogą się zmienić"],
        ["3. Leczenie", "Wykonanie etapów zaplanowanych przez lekarza", "Kolejność etapów, przerwy na gojenie i możliwy kolejny pobyt"],
        ["4. Kontrola i powrót", "Kontrola przed lotem, dokumentacja i zasady kontaktu po powrocie", "Kto odpowiada za pomoc po powrocie i jak zgłaszać problem"]
      ] } },
      { title: "Zęby w Turcji w Antalyi: klinika, godziny i języki", paragraphs: [
        `Antalya leży na południowym wybrzeżu Turcji, nad Morzem Śródziemnym. Klinika Akdeniz Dental, prowadzona przez operatora serwisu, przyjmuje pacjentów w Antalyi ${hoursSummary}. To ${clinicOpenDays} dni w tygodniu po ${clinicHoursPerDay} godzin, czyli ${clinicOpenDays * clinicHoursPerDay} godzin tygodniowo. Godziny pochodzą ze strony kliniki z 3 października 2026 (${CLINIC_TIME_ZONE_NOTE}).`,
        `Turcja nie zmienia czasu, więc różnica do Polski wynosi 2 godziny zimą i 1 godzinę latem. Godzina 9:00 w Antalyi to 7:00 w Polsce zimą i 8:00 latem; uwzględnij to, umawiając rozmowę lub odpisując na wiadomość.`,
        `Klinika podaje obsługę pacjentów w ${serviceLanguages.length} językach: ${languagesSummary}. Rozmowa po polsku z lekarzem to co innego niż pomoc koordynatora, dlatego zapytaj o to przed rezerwacją. Zespół lekarzy poznasz na stronie „Nasi lekarze”, a zakres i koszt leczenia opisuje strona o kosztach.`
      ] },
      { title: "Przed wyjazdem", bullets: ["przekaż dokumentację bezpiecznym kanałem wskazanym przez organizatora", "uzyskaj pisemny zakres wstępnego planu i kosztów", "nie rezerwuj zbyt krótkiego pobytu bez potwierdzenia harmonogramu", "sprawdź ważność dokumentów podróży i aktualne zalecenia konsularne", "zostaw czas na kontrolę przed lotem powrotnym"] },
      { title: "Na miejscu", cards: [
        { title: "Badanie i potwierdzenie planu", text: "Wstępna propozycja może zmienić się po badaniu klinicznym i diagnostyce." },
        { title: "Świadoma zgoda", text: "Przed leczeniem powinny zostać omówione alternatywy, ograniczenia i ryzyka." },
        { title: "Dokumentacja", text: "Poproś o kopię planu, wykonanych procedur, użytych materiałów i zaleceń." },
        { title: "Kontrola przed powrotem", text: "Ustal, co wymaga sprawdzenia przed lotem i jak zgłaszać problem po powrocie." }
      ]},
      { title: "Po powrocie do Polski", paragraphs: ["Zachowaj dokumentację i dane kontaktowe kliniki. Jeszcze przed wyjazdem ustal, do kogo zwrócisz się po powrocie do Polski, jeśli będzie potrzebna kontrola, korekta lub pilna pomoc."] },
      { title: "Ubezpieczenie zdrowotne i polisa podróżna", paragraphs: ["Europejska Karta Ubezpieczenia Zdrowotnego (EKUZ) uprawnia do świadczeń tylko w państwach UE i EFTA. Turcja do nich nie należy, więc EKUZ nie jest podstawą pokrycia kosztów leczenia w Antalyi. Informacje o leczeniu za granicą publikuje portal pacjent.gov.pl.", "Przed wyjazdem sprawdź w warunkach polisy, czy obejmuje ona planowe leczenie stomatologiczne, powikłania po zabiegu oraz ewentualny dodatkowy pobyt. Zapisz odpowiedź ubezpieczyciela, zamiast opierać się na ustnym zapewnieniu."] },
      { title: "Umowa, zaliczka i warunki wyjazdu", paragraphs: ["Jeżeli organizator sprzedaje wyjazd jako pakiet, Europejskie Centrum Konsumenckie wskazuje elementy, które powinna zawierać umowa: miejsce i czas trwania, rodzaj zakwaterowania, cenę łączną, warunki płatności, zasady odwołania i ubezpieczenie. Przy leczeniu rozdziel w dokumentach część medyczną, którą wykonuje klinika, od części organizacyjnej, za którą może odpowiadać pośrednik.", "Zachowaj pisemne potwierdzenie zaliczki, jej przeznaczenia i warunków zwrotu. Jeśli umowa nie wymienia hotelu, transferu lub kontroli przed wylotem, traktuj je jako niewliczone, dopóki nie otrzymasz potwierdzenia."] },
      { title: "Obsługa po polsku: o co zapytać", paragraphs: [`Klinika podaje obsługę w językach: ${languagesSummary}. Przed rezerwacją ustal, co to oznacza w Twoim przypadku: rozmowa po polsku z lekarzem to co innego niż pomoc koordynatora lub doradcy. Więcej o wyborze kliniki znajdziesz w poradniku o wyborze kliniki.`], bullets: ["Czy po polsku rozmawia lekarz prowadzący, czy tylko koordynator lub doradca?", "Kto będzie Twoją osobą kontaktową i w jakich godzinach jest dostępna?", "W jakim języku otrzymasz plan leczenia, zgodę na zabieg i zalecenia po leczeniu?", "Kto wyjaśni Ci przebieg wizyty w gabinecie, jeśli lekarz nie mówi po polsku?", "Jak wygląda kontakt po powrocie do Polski i w jakim języku jest prowadzony?"] },
      { title: "Plan rozmowy z kliniką przed rezerwacją lotu", bullets: ["zakres wstępnego planu i etapy, które mogą wymagać kolejnego pobytu", "kto prowadzi leczenie i kto będzie dostępny po Twoim wyjeździe", "jak wygląda przekazanie dokumentacji, zdjęć RTG i listy użytych materiałów", "co klinika uznaje za zdarzenie wymagające szybkiego kontaktu po powrocie", "jakie czynności muszą zostać wykonane przed lotem powrotnym"] }
    ],
    faq: [
      { question: "Gdzie w Antalyi przyjmuje klinika Akdeniz Dental i w jakich godzinach?", answer: `Według strony kliniki przyjmuje pacjentów w Antalyi ${hoursSummary}. Dokładny adres, dojazd i termin pierwszej wizyty ustal w pisemnej ofercie.` },
      { question: "Czy w Antalyi lekarz mówi po polsku?", answer: `Klinika podaje obsługę w językach: ${languagesSummary}. To nie oznacza, że każdy lekarz prowadzi rozmowę po polsku. Zapytaj przed rezerwacją, kto będzie rozmawiał z Tobą po polsku i na którym etapie leczenia.` },
      { question: "Ile trwa leczenie zębów w Turcji i ile dni zostać w Antalyi?", answer: "Nie podajemy jednej liczby bez zweryfikowanego planu. Czas zależy od rodzaju leczenia, etapów, gojenia i wymaganych kontroli, a niektóre plany mogą wymagać więcej niż jednego pobytu." },
      { question: "Czy hotel i transfer w Antalyi są wliczone w ofertę?", answer: "Nie zostało to potwierdzone dla aktualnej oferty. Hotel i transfer powinny być wyraźnie wymienione w pisemnej wycenie, jeśli są wliczone." },
      { question: "Czy EKUZ obowiązuje w Turcji?", answer: "Nie. EKUZ dotyczy świadczeń w państwach UE i EFTA, a Turcja do nich nie należy. Sprawdź w polisie podróżnej, czy obejmuje planowe leczenie stomatologiczne i powikłania." },
      { question: "Czy leczenie można połączyć z wakacjami?", answer: "Plan aktywności powinien uwzględniać zalecenia lekarza i przebieg leczenia. Priorytetem jest bezpieczna organizacja terapii i kontroli." },
      { question: "Jak wybrać klinikę stomatologiczną w Antalyi?", answer: "Zacznij od kryteriów, a nie od rankingu: podmiot i lekarz, pisemny plan, zakres ceny oraz opieka po powrocie. Szczegółową listę pytań znajdziesz w poradniku o wyborze kliniki." },
      { question: "Czy do Turcji potrzebna jest wiza dla Polaków?", answer: "Zasady wjazdu zależą od obywatelstwa, dokumentu i celu pobytu. Według komunikatów dla podróżujących obywatele Polski mogą wjechać do Turcji bez wizy na krótki pobyt, ale sprawdź aktualne wymogi, w tym ważność dokumentu, w informacjach MSZ przed zakupem biletu." },
      { question: "Kiedy najlepiej jechać na leczenie zębów do Antalyi?", answer: "Termin wynika z planu leczenia, czasu na gojenie i kontrole, a nie z pogody. Ustal najpierw harmonogram z lekarzem, a dopiero potem kupuj bilety; w sezonie wakacyjnym ceny lotów i noclegów mogą być wyższe, co sprawdzisz w aktualnych ofertach." },
      { question: "Co zabrać na leczenie zębów do Antalyi?", answer: "Dokument podróży, polisę podróżną, listę przyjmowanych leków i alergii, wcześniejszą dokumentację i zdjęcia RTG, jeśli je masz, oraz dane kontaktowe kliniki. Zapytaj klinikę, czego potrzebuje lekarz przed pierwszą wizytą." },
      { question: "Czy za leczenie można zapłacić kartą lub w euro?", answer: "Cennik kliniki jest w euro. Dopuszczalne formy płatności i walutę rozliczenia ustal w pisemnej ofercie, a także zapytaj o prowizję i o dokument potwierdzający wpłatę." }
    ],
    sources: [
      { label: "Ministerstwo Spraw Zagranicznych RP: informacje dla podróżujących do Turcji", href: "https://www.gov.pl/web/turcja/informacje-dla-podrozujacych" },
      { label: "pacjent.gov.pl: leczenie za granicą", href: "https://pacjent.gov.pl/leczenie-za-granica" },
      { label: "NFZ: EKUZ obowiązuje w państwach UE i EFTA", href: "https://www.nfz.gov.pl/dla-pacjenta/nasze-zdrowie-w-ue/leczenie-w-krajach-unii-europejskiej-i-efta/wypoczynek-w-panstwach-czlonkowskich-ueefta-ekuz/" },
      { label: "Europejskie Centrum Konsumenckie: wyjazd zorganizowany i prawa konsumenta", href: "https://konsument.gov.pl/wyjazd-zorganizowany-prawa-konsumenta/" },
      { label: "Wikipedia: Antalya", href: "https://en.wikipedia.org/wiki/Antalya" }
    ],
    lastUpdated: "2026-10-29",
    ctaLabel: "Zapytaj o plan wyjazdu", ctaEvent: "antalya_cta"
  },
  "jak-wybrac-klinike": {
    slug: "jak-wybrac-klinike", title: "Jak wybrać klinikę stomatologiczną w Turcji",
    description: "Jak wybrać klinikę stomatologiczną w Turcji: tabela porównania ofert, 20 pytań przed wpłatą, lekarz, plan leczenia, opieka po powrocie i reklamacje.",
    eyebrow: "Bezpieczna decyzja", h1: "Jak wybrać klinikę stomatologiczną w Turcji",
    lead: "Dobra decyzja opiera się na możliwych do sprawdzenia informacjach: kto leczy, gdzie odbywa się leczenie, jaki jest plan i co dzieje się po powrocie.",
    answerTitle: "Jak wybrać klinikę stomatologiczną w Turcji?",
    answer: "Nie wybieraj kliniki wyłącznie na podstawie ceny, zdjęć w mediach społecznościowych albo obietnicy szybkiego efektu. Najpierw zweryfikuj podmiot, lekarza, zakres odpowiedzialności i dokumentację.",
    sections: [
      { title: "Co sprawdzić przed wpłatą", bullets: ["pełna nazwa i adres podmiotu wykonującego leczenie", "imię, nazwisko, specjalizacja i możliwość weryfikacji lekarza", "pisemny plan z alternatywami i kosztami dodatkowymi", "nazwa materiałów i systemów, które zostaną użyte", "zasady przechowywania i przekazania dokumentacji", "opieka po leczeniu, reklamacje i sytuacje nagłe", "jasne warunki zaliczki, odwołania i zwrotu"] },
      { title: "Jak porównać dwie oferty klinik", paragraphs: ["Zestaw oferty obok siebie według tych samych kryteriów. Tabela nie zawiera cen ani rankingu: pokazuje, co ustalić i co powinno wzbudzić pytania."], table: { headers: ["Kryterium", "Co ustalić", "Sygnał ostrzegawczy"], rows: [
        ["Podmiot i adres", "Pełna nazwa, adres i strona umowy z pacjentem", "Tylko nazwa handlowa lub profil w mediach społecznościowych"],
        ["Lekarz prowadzący", "Imię, nazwisko, specjalizacja i sposób weryfikacji", "Brak nazwiska lub odpowiedź „zajmie się Pan/Pani ktoś z zespołu”"],
        ["Plan i alternatywy", "Pisemny plan z mniej inwazyjnymi opcjami i etapami", "Plan bez badania i bez opisu alternatyw"],
        ["Zakres ceny", "Co obejmuje cena, a co może być dopłatą", "Jedna kwota bez rozbicia na elementy"],
        ["Materiały i prace", "Nazwy implantów, materiałów i laboratorium", "Odmowa podania nazw materiałów"],
        ["Po leczeniu", "Kontrola przed wylotem, kontakt po powrocie, reklamacje", "Brak opisu opieki po powrocie do Polski"],
        ["Płatności", "Zaliczka a zadatek, zwrot, odwołanie na piśmie", "Presja na szybką wpłatę, cena „ważna tylko dziś”"]
      ] } },
      { title: "Zaliczka, zadatek i zwrot", paragraphs: ["Zanim wpłacisz pieniądze, ustal na piśmie, czy jest to zaliczka, czy zadatek, i na co jest przeznaczona. UOKiK wskazuje, że zaliczka podlega zwrotowi, gdy konsument rezygnuje z usługi, a zadatek wykonawca może wtedy zatrzymać. Wpłata nie może pokrywać całego wynagrodzenia za usługę."] },
      { title: "Kto odpowiada za co", paragraphs: ["Jeżeli w procesie uczestniczy pośrednik, koordynator lub strona informacyjna, zapytaj, kto odpowiada za organizację wyjazdu, a kto za leczenie. Decyzje medyczne powinien podejmować uprawniony lekarz, a umowa wskazywać właściwy podmiot."] },
      { title: "20 pytań, które warto zadać przed wpłatą zaliczki", paragraphs: ["Odpowiedzi powinny być możliwe do zachowania w wiadomości, planie leczenia albo warunkach umowy. Brak odpowiedzi nie przesądza o jakości leczenia, ale wymaga wyjaśnienia przed decyzją."], bullets: [
        "jaka jest pełna nazwa prawna i adres placówki wykonującej leczenie?",
        "kto jest stroną umowy z pacjentem?",
        "jak nazywa się lekarz prowadzący i gdzie można zweryfikować jego uprawnienia?",
        "kto przygotował wstępny plan: lekarz czy koordynator sprzedaży?",
        "jakiej dokumentacji potrzeba przed podróżą?",
        "które elementy planu mogą zmienić się po badaniu na miejscu?",
        "które zęby wymagają leczenia i dlaczego?",
        "które własne zęby można zachować?",
        "jakie mniej inwazyjne alternatywy zostały rozważone?",
        "jakie implanty, materiały i prace protetyczne zostaną użyte?",
        "co obejmuje cena, a co może być dopłatą?",
        "ile wizyt i oddzielnych wyjazdów może być potrzebnych?",
        "czy plan obejmuje rozwiązanie tymczasowe i docelowe?",
        "jakie ryzyka i ograniczenia są istotne w tym przypadku?",
        "kto udziela pomocy w razie problemu podczas pobytu?",
        "kto odpowiada za kontrolę i pomoc po powrocie do Polski?",
        "jakie dokumenty, zdjęcia i dane materiałów otrzyma pacjent po leczeniu?",
        "jakie są warunki gwarancji, jej wyłączenia i wymagane kontrole?",
        "kto pokrywa leczenie lub podróż, jeżeli potrzebna jest korekta?",
        "jakie są zasady zaliczki, odwołania, zwrotu i reklamacji?"
      ] },
      { title: "Czy warto jechać do Turcji na leczenie zębów?", paragraphs: ["Nie ma jednej odpowiedzi dla wszystkich. Wyjazd ma sens, gdy leczenie da się zaplanować z wyprzedzeniem, a lekarz, plan, zakres ceny i opieka po powrocie zostały potwierdzone na piśmie. Brytyjska służba zdrowia (NHS) radzi, by decyzję o leczeniu za granicą opierać na jakości opieki, a nie na atrakcyjności miejsca wyjazdu."], bullets: ["rozmowa z własnym dentystą lub lekarzem jako druga opinia przed decyzją", "informacje o stanie zdrowia i przyjmowanych lekach, które lekarz musi poznać przed ustaleniem planu", "czas na leczenie wieloetapowe i na odpoczynek po zabiegu przed podróżą powrotną", "jasna odpowiedź, kto pomoże po powrocie i w razie komplikacji", "polisa podróżna i poinformowanie ubezpieczyciela o planowanym leczeniu"] },
      { title: "Gdzie robić zęby w Turcji? Jak wybrać miasto i klinikę", paragraphs: ["Miejsce jest mniej ważne niż możliwość sprawdzenia lekarza, planu i zasad opieki, dlatego zacznij od kryteriów z listy powyżej, a nie od rankingu. Serwis nie publikuje listy „najlepszych klinik”: jego operator prowadzi klinikę Akdeniz Dental w Antalyi, więc taki ranking nie byłby neutralny. Plan wyjazdu do Antalyi opisuje osobna strona o leczeniu w Antalyi."] },
      { title: "Czerwone flagi", cards: [
        { title: "Plan bez diagnostyki", text: "Ostateczna obietnica leczenia bez badania i dokumentacji." },
        { title: "Brak nazwisk", text: "Nie wiadomo, kto będzie leczył i jakie ma kwalifikacje." },
        { title: "Presja na wpłatę", text: "Cena ważna tylko dziś lub odmowa przesłania warunków na piśmie." },
        { title: "Brak opieki po powrocie", text: "Niejasna procedura w razie bólu, korekty lub komplikacji." }
      ]}
    ],
    faq: [
      { question: "Czy serwis jest niezależną porównywarką klinik?", answer: "Nie. Serwis ma cel komercyjny. Serwis prowadzi spółka DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ, która prowadzi także klinikę Akdeniz Dental w Antalyi. Nie jest więc neutralnym rankingiem." },
      { question: "Jak wybrać klinikę w Turcji w 5 krokach?", answer: "1) Sprawdź pełną nazwę i adres podmiotu. 2) Poznaj lekarza i zweryfikuj jego uprawnienia. 3) Poproś o pisemny plan z alternatywami. 4) Porównaj zakres ceny, a nie tylko kwotę. 5) Ustal na piśmie opiekę i kontrole po powrocie do Polski." },
      { question: "Czy same opinie w Google wystarczą?", answer: "Nie. Mogą pomóc w ocenie kliniki, ale sprawdź też lekarza, plan leczenia, dokumentację i zasady opieki po powrocie." },
      { question: "Kiedy wpłacić zaliczkę?", answer: "Dopiero po poznaniu podmiotu, warunków płatności, zasad zwrotu oraz zakresu wstępnej oferty. Dane te powinny być dostępne na piśmie." },
      { question: "Czy warto jechać do Turcji zrobić sobie zęby?", answer: "Zależy od planu leczenia, stanu zdrowia i możliwości kontroli po powrocie. Wyjazd ma sens, gdy lekarz, zakres ceny i opieka po leczeniu są potwierdzone na piśmie, a decyzja nie opiera się tylko na cenie." },
      { question: "Gdzie najlepiej robić zęby w Turcji?", answer: "Nie wskazujemy jednego miasta ani kliniki jako najlepszej. Porównaj lekarza, plan leczenia, zakres ceny, dokumentację i opiekę po powrocie. Operator serwisu prowadzi klinikę w Antalyi, więc serwis nie jest neutralnym rankingiem." },
      { question: "Jak znaleźć dobrą klinikę dentystyczną w Turcji?", answer: "Zacznij od kryteriów, które da się sprawdzić: podmiot i adres, lekarz z możliwością weryfikacji, pisemny plan z alternatywami, zakres ceny oraz zasady opieki po powrocie. Listę pytań znajdziesz na tej stronie, a miejsce w rankingu nie zastępuje tych kroków." },
      { question: "Czy certyfikaty JCI lub ISO gwarantują dobre leczenie?", answer: "Nie. Certyfikat jakości zwykle dotyczy organizacji lub procesów, a nie wyniku leczenia konkretnego pacjenta. Sprawdź, kto go wydał, czy dotyczy tej placówki i czy jest aktualny, a lekarza i plan zweryfikuj osobno." },
      { question: "Czy lepiej wybrać klinikę przez pośrednika czy bezpośrednio?", answer: "Niezależnie od drogi ustal na piśmie, kto jest stroną umowy, kto odpowiada za leczenie, a kto za organizację wyjazdu. Zapytaj pośrednika o prowizję i o to, czy wpływa na cenę lub rekomendację. Ten serwis prowadzi spółka, która prowadzi klinikę Akdeniz Dental, więc nie jest neutralnym pośrednikiem." },
      { question: "Jak sprawdzić, czy dentysta w Turcji ma uprawnienia?", answer: "Poproś o imię i nazwisko lekarza, uczelnię i numer wpisu lub dyplomu oraz o wskazanie, gdzie można je zweryfikować. Sprawdź dane w rejestrze lub u organu, który je wydał, a brak odpowiedzi wyjaśnij przed wpłatą zaliczki." },
      { question: "Czy klinika powinna mieć obsługę po polsku?", answer: "To nie jest wymóg, ale ułatwia komunikację. Ustal na piśmie, kto i w jakim języku prowadzi kontakt przed wyjazdem, na miejscu i po powrocie oraz w jakim języku będą plan leczenia, zgoda i umowa." }
    ],
    sources: [{ label: "UOKiK: Zadatek czy zaliczka? Porady UOKiK", href: "https://archiwum.uokik.gov.pl/aktualnosci.php?news_id=11145" }, nhsAbroad],
    lastUpdated: "2026-12-21",
    ctaLabel: "Poproś o wstępną ocenę", ctaEvent: "jak_wybrac_klinike_cta"
  },
  "o-nas": {
    slug: "o-nas", title: "O serwisie Zęby w Turcji", description: "Czym jest serwis Zęby w Turcji: cel komercyjny, relacja z kliniką Akdeniz Dental, zasady transparentności, źródła treści i zakres odpowiedzialności.",
    eyebrow: "Transparentność", h1: "O serwisie",
    lead: "Zęby w Turcji to polskojęzyczny serwis informacyjny przygotowany dla osób rozważających leczenie stomatologiczne w Turcji, ze szczególnym uwzględnieniem Antalyi.",
    answer: "To serwis informacyjny o celu komercyjnym. Serwis prowadzi spółka DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ, która prowadzi także klinikę Akdeniz Dental w Antalyi. Serwis nie wykonuje leczenia, nie jest niezależną porównywarką i nie zastępuje porady lekarza.",
    lastUpdated: "2026-10-02",
    sources: [{ label: "Polityka redakcyjna: autorstwo, źródła i korekty", href: "/polityka-redakcyjna" }, { label: "Weryfikacja medyczna: zasady i status recenzji", href: "/weryfikacja-medyczna" }, { label: "Eksperci: profile recenzentów i powiązania z kliniką", href: "/eksperci" }, { label: "Nasi lekarze: zespół kliniki prowadzonej przez operatora serwisu", href: "/nasi-lekarze" }, { label: "Akdeniz Dental: oficjalna strona kliniki prowadzonej przez operatora serwisu", href: "https://akdenizdental.com" }, { label: "Metodologia serwisu", href: "/metodologia" }, { label: "Właściciel serwisu", href: "/wlasciciel-serwisu" }, { label: "Korekty i zgłaszanie błędów", href: "/korekty" }],
    faq: [
      { question: "Czy serwis jest niezależny od kliniki Akdeniz Dental?", answer: "Nie. To serwis informacyjny o celu komercyjnym. Serwis prowadzi spółka DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ, która prowadzi także klinikę Akdeniz Dental w Antalyi. Nie przedstawiamy go jako neutralnego rankingu." },
      { question: "Kto jest operatorem serwisu?", answer: "DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ z siedzibą w Antalyi, w Turcji (Çaybaşı, 1358. Sk. Premier Plaza D:1 B Blok, 07100 Muratpaşa). To ta sama spółka, która prowadzi klinikę Akdeniz Dental." },
      { question: "Jak zgłosić błąd lub nieaktualną cenę?", answer: "Przez stronę kontaktową. Zgłoszenie jest sprawdzane ze źródłem, a data strony zmienia się po wprowadzeniu istotnej korekty." }
    ],
    sections: [
      { title: "Nasze zasady", bullets: ["nie publikujemy niezweryfikowanych cen ani obietnic rezultatów", "nie tworzymy fikcyjnych opinii i przypadków przed i po", "oddzielamy treść informacyjną od decyzji medycznej", "wskazujemy brak danych zamiast zastępować go marketingową deklaracją"] },
      { title: "Czym jest serwis, a czym nie", paragraphs: ["Serwis zbiera i porządkuje informacje o leczeniu stomatologicznym w Turcji: metodach, kosztach z cennika kliniki, planowaniu wyjazdu i opiece po powrocie. Nie świadczy usług medycznych, nie stawia diagnoz i nie ustala planów leczenia.", "Treści opisują ogólne zasady. O kwalifikacji do konkretnego zabiegu decyduje lekarz po badaniu, a pisemna oferta kliniki ma pierwszeństwo przed informacjami z tego serwisu."] },
      { title: "Jak powstają treści", paragraphs: ["Teksty przygotowuje redakcja serwisu zgodnie z polityką redakcyjną. Ceny pochodzą z cennika kliniki prowadzonej przez operatora serwisu i mają datę aktualizacji. Status recenzji medycznej jest przypisany do konkretnej strony i widoczny na niej. Strony bez recenzji są jako takie oznaczone."], bullets: ["standard autorstwa, źródeł i korekt opisuje polityka redakcyjna", "zasady i zakres recenzji opisuje strona o weryfikacji medycznej", "profile recenzentów znajdują się w sekcji Eksperci, a zespół kliniki na stronie Nasi lekarze"] },
      { title: "Operator serwisu i relacja z kliniką", paragraphs: ["Serwis prowadzi spółka DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ, która prowadzi także klinikę Akdeniz Dental w Antalyi. Dlatego nie przedstawiamy kliniki jako niezależnej. Recenzenci medyczni serwisu są związani z tą kliniką zawodowo i komercyjnie, co ujawniamy na stronach recenzji i w profilach ekspertów.", "Dane rejestrowe operatora podajemy poniżej. Dane kontaktowe są dostępne przez formularz na stronie kontaktowej."] },
      { title: "Jak zgłosić błąd lub zastrzeżenie", paragraphs: ["Błąd merytoryczny, nieaktualną cenę lub zastrzeżenie do treści możesz zgłosić przez stronę kontaktową. Zgłoszenie jest sprawdzane ze źródłem, a data strony zmienia się dopiero po wprowadzeniu istotnej korekty."] }
    ]
  },
  kontakt: {
    slug: "kontakt", schemaType: "ContactPage", lastUpdated: "2026-10-02", title: "Kontakt i bezpłatna konsultacja", description: "Poproś o bezpłatną wycenę leczenia zębów w Antalyi: podaj imię, wybierz WhatsApp, telefon lub e-mail i kraj zamieszkania. Wiadomość jest opcjonalna.",
    eyebrow: "Następny krok", h1: "Poproś o wstępną ocenę leczenia",
    lead: "W formularzu możesz krótko opisać, jakie leczenie rozważasz i o co chcesz zapytać. Nie przesyłaj dokumentacji medycznej, dopóki nie otrzymasz potwierdzonego bezpiecznego kanału.",
    answer: "Podaj dane kontaktowe i krótko opisz, czego potrzebujesz. Zgłoszenie jest przesyłane przez Formspree. Plan leczenia ustala lekarz po badaniu; nie przesyłaj dokumentacji medycznej przez formularz.",
    sections: [
      { title: "Przygotuj przed kontaktem", bullets: ["rodzaj leczenia, które rozważasz", "krótki opis problemu bez zbędnych danych zdrowotnych", "preferowany sposób kontaktu", "pytania o koszt, etapy i organizację wyjazdu"] },
      { title: "Czego nie wysyłać przez formularz", paragraphs: ["Nie przesyłaj zdjęć, wyników badań, rentgenów ani innych danych o zdrowiu, dopóki nie otrzymasz potwierdzenia bezpiecznego kanału. Wystarczy krótki opis tego, jakiego leczenia dotyczy pytanie."] },
      { title: "Dane z formularza i prywatność", paragraphs: ["Zgłoszenie jest przekazywane przez usługę Formspree. Zakres przetwarzania danych opisuje polityka prywatności. Strona kontaktowa nie zastępuje konsultacji lekarskiej, a odpowiedź na zgłoszenie nie jest planem leczenia."] }
    ],
    faq: [
      { question: "Czy mogę wysłać dokumentację medyczną przez formularz?", answer: "Nie. Nie przesyłaj dokumentacji ani zdjęć, dopóki nie otrzymasz potwierdzenia bezpiecznego kanału. Wystarczy krótki opis pytania." },
      { question: "Czy odpowiedź na zgłoszenie jest planem leczenia?", answer: "Nie. Wstępna ocena pomaga określić możliwy zakres, ale plan leczenia ustala lekarz po badaniu i diagnostyce." },
      { question: "Jakie dane podać w formularzu?", answer: "Imię i nazwisko, telefon, WhatsApp, e-mail i kraj oraz opcjonalnie krótką wiadomość o rodzaju leczenia, które rozważasz." }
    ],
    sources: [{ label: "Polityka prywatności serwisu", href: "/polityka-prywatnosci" }, { label: "Formspree: polityka prywatności usługi przekazującej zgłoszenia", href: "https://formspree.io/legal/privacy-policy/" }],
    form: true
  },
  "polityka-redakcyjna": {
    slug: "polityka-redakcyjna", title: "Polityka redakcyjna", description: "Jak powstają, są aktualizowane i oznaczane treści w serwisie Zęby w Turcji: autorstwo, źródła, korekty, daty i ujawnienie celu komercyjnego.",
    lastUpdated: "2026-10-02",
    sources: [{ label: "Weryfikacja medyczna: zasady i status recenzji", href: "/weryfikacja-medyczna" }, { label: "Eksperci: profile recenzentów i powiązania z kliniką", href: "/eksperci" }, { label: "O serwisie: cel komercyjny i relacja z kliniką", href: "/o-nas" }, { label: "UOKiK: fałszywe opinie (Fake opinions? Stop!)", href: "https://uokik.gov.pl/en/fake-opinions-stop" }, { label: "Metodologia serwisu", href: "/metodologia" }, { label: "Właściciel serwisu", href: "/wlasciciel-serwisu" }, { label: "Korekty i zgłaszanie błędów", href: "/korekty" }],
    eyebrow: "Standard treści", h1: "Polityka redakcyjna",
    lead: "Treści mają pomagać w podjęciu świadomej decyzji, a nie zastępować diagnozę lub konsultację z lekarzem dentystą.",
    answer: "Oddzielamy informacje kliniczne, logistyczne i komercyjne. Każda istotna aktualizacja powinna mieć datę, źródła i informację o autorze oraz recenzji medycznej, jeżeli faktycznie się odbyła.",
    sections: [
      { title: "Zasady publikacji", bullets: ["każde źródło musi bezpośrednio potwierdzać konkretną informację, przy której zostało podane; sam autorytet domeny nie wystarcza", "w sprawach dotyczących polskich pacjentów w pierwszej kolejności korzystamy z właściwych polskich i unijnych instytucji, wytycznych organizacji stomatologicznych oraz wysokiej jakości literatury dentystycznej", "nie tworzymy nieistniejących ekspertów, cen, opinii ani statystyk", "korygujemy błędy i aktualizujemy treści, gdy zmieniają się dane", "ujawniamy cel komercyjny i relacje z usługodawcami"] },
      { title: "Zgłaszanie i dokumentowanie korekt", paragraphs: ["Jeżeli zauważysz błąd merytoryczny lub nieaktualną informację, skontaktuj się z nami przez stronę kontaktową. Redakcja rejestruje zgłoszenie, sprawdza źródło i zakres poprawki oraz aktualizuje datę strony dopiero po wprowadzeniu istotnej zmiany. Treści kliniczne wymagają ponownej oceny odpowiednio wykwalifikowanej osoby, zanim zostaną oznaczone jako zweryfikowane."] },
      { title: "Rodzaje treści w serwisie", cards: [
        { title: "Przewodniki informacyjne", text: "Opisują metody leczenia, pytania do kliniki i organizację wyjazdu. Nie są poradą medyczną." },
        { title: "Cennik", text: "Pozycje pochodzą z cennika kliniki prowadzonej przez operatora serwisu, mają datę aktualizacji i nie są ceną całego leczenia." },
        { title: "Strony zaufania", text: "Opisują autorstwo, recenzje, zespół kliniki i relacje komercyjne." },
        { title: "Strony prawne", text: "Regulamin, prywatność i cookies. Dane operatora podano na stronie „O serwisie”; pełne teksty prawne są w przygotowaniu." }
      ]},
      { title: "Daty i oznaczenia na stronach", paragraphs: ["Każda strona treści pokazuje datę publikacji i aktualizacji oraz status recenzji medycznej w panelu informacji o treści. Zmiana daty aktualizacji oznacza istotną korektę informacji, a nie sam zabieg kosmetyczny w tekście."] },
      { title: "Ceny i kurs walut", paragraphs: ["Ceny pochodzą z cennika kliniki, są podane w EUR i mają widoczną datę aktualizacji. Przeliczenie na PLN jest orientacyjne, opiera się na kursie z podaną datą i nie jest aktualizowane automatycznie. Cena pozycji z cennika nie jest ceną całego leczenia ani pakietu."] },
      { title: "Oceny i opinie z zewnętrznych serwisów", paragraphs: ["Oceny z Trustpilot i Map Google pokazujemy jako dane zewnętrzne, z datą odczytu i linkiem do profilu. Nie traktujemy ich jako oceny medycznej i nie oznaczamy ich w danych strukturalnych jako własnej oceny serwisu. Wzmianki o lekarzach z opinii pacjentów opisujemy jako opinie, a nie weryfikację kwalifikacji."] },
      { title: "Źródła zewnętrzne", paragraphs: ["Przy informacjach o prawach pacjenta i konsumenta korzystamy z instytucji publicznych, takich jak portal pacjent.gov.pl, NFZ, UOKiK i Europejskie Centrum Konsumenckie. Źródło musi bezpośrednio potwierdzać informację, przy której je podajemy."] },
      { title: "Konflikt interesów", paragraphs: ["Serwis ma cel komercyjny. Serwis prowadzi spółka DENT AKDENİZ AĞIZ VE DİŞ SAĞLIĞI HİZMETLERİ LİMİTED ŞİRKETİ, która prowadzi także klinikę Akdeniz Dental w Antalyi. Recenzenci medyczni są związani z tą kliniką, dlatego opisujemy to powiązanie przy ich profilach i nie przedstawiamy ich jako niezależnych ekspertów."] },
      { title: "Autorstwo", paragraphs: ["Obecne treści przypisane są redakcji serwisu. Nie oznaczamy ich jako zweryfikowane medycznie do czasu zakończenia imiennej recenzji przez osobę o potwierdzonych kwalifikacjach."] }
    ]
  },
  "listy-kontrolne": {
    slug: "listy-kontrolne", published: "2026-10-02", lastUpdated: "2026-10-02", title: "Listy kontrolne dla pacjentów",
    description: "Zbiór list kontrolnych dla pacjentów: wybór kliniki, płatności, przygotowanie wyjazdu, ocena opinii i zdjęć przed i po oraz opieka po powrocie.",
    eyebrow: "Narzędzia dla pacjenta", h1: "Listy kontrolne dla pacjentów",
    lead: "Krótkie listy do przejścia przed wpłatą, wyjazdem i decyzją o leczeniu. Każda opiera się na pełnym przewodniku, do którego prowadzi link.",
    answer: "Przejdź listy po kolei: najpierw sprawdź podmiot i warunki płatności, potem plan wyjazdu, opinie i zdjęcia. Brak odpowiedzi na któreś pytanie nie przesądza o jakości leczenia, ale wymaga wyjaśnienia przed decyzją.",
    sections: [
      { title: "Przed wpłatą zaliczki", bullets: ["pełna nazwa i adres podmiotu wykonującego leczenie", "imię, nazwisko i możliwość weryfikacji lekarza", "pisemny plan z alternatywami i kosztami dodatkowymi", "nazwa materiałów i systemów, które zostaną użyte", "zasady przechowywania i przekazania dokumentacji", "opieka po leczeniu, reklamacje i sytuacje nagłe", "jasne warunki zaliczki lub zadatku, odwołania i zwrotu"] },
      { title: "Przed rezerwacją wyjazdu", bullets: ["przekaż dokumentację bezpiecznym kanałem wskazanym przez organizatora", "uzyskaj pisemny zakres wstępnego planu i kosztów", "nie rezerwuj zbyt krótkiego pobytu bez potwierdzenia harmonogramu", "sprawdź ważność dokumentów podróży i aktualne zalecenia konsularne", "zostaw czas na kontrolę przed lotem powrotnym", "sprawdź w polisie, czy obejmuje planowe leczenie stomatologiczne i powikłania"] },
      { title: "Pytania do kliniki przed rezerwacją lotu", bullets: ["zakres wstępnego planu i etapy, które mogą wymagać kolejnego pobytu", "kto prowadzi leczenie i kto będzie dostępny po Twoim wyjeździe", "jak wygląda przekazanie dokumentacji, zdjęć RTG i listy użytych materiałów", "co klinika uznaje za zdarzenie wymagające szybkiego kontaktu po powrocie", "jakie czynności muszą zostać wykonane przed lotem powrotnym"] },
      { title: "Ocena opinii", bullets: ["opinia opisuje konkretny zakres leczenia i etapy, a nie tylko ogólne wrażenie", "rozróżnia opiekę organizacyjną od oceny medycznej", "nie obiecuje identycznego rezultatu każdej osobie", "pokazuje datę i kontekst doświadczenia", "porównaj kilka niezależnych serwisów i przeczytaj także oceny negatywne"] },
      { title: "Ocena zdjęć przed i po", bullets: ["sprawdź, czy zdjęcia wykonano w podobnym świetle i ustawieniu", "zapytaj, jaki dokładnie zakres leczenia przedstawiono", "odróżnij efekt tymczasowy od ostatecznej odbudowy", "nie oceniaj zdrowia tkanek wyłącznie na podstawie fotografii", "pamiętaj, że indywidualny wynik może być inny"] },
      { title: "Po powrocie do Polski", bullets: ["zachowaj dokumentację i dane kontaktowe kliniki", "ustal jeszcze przed wyjazdem, do kogo zwrócisz się po powrocie", "ustal, co wymaga sprawdzenia przed lotem i jak zgłaszać problem po powrocie"] },
      { title: "Pełne przewodniki", paragraphs: ["Każda lista skraca treść jednego z przewodników: wybór kliniki, plan wyjazdu, ocena opinii i zdjęć przed i po oraz opieka po leczeniu. Kontrolę kosztów znajdziesz na stronie z cennikiem. Wszystkie linki są poniżej."] }
    ],
    sources: [{ label: "Jak wybrać klinikę stomatologiczną w Turcji", href: "/jak-wybrac-klinike" }, { label: "Leczenie zębów w Antalyi: plan wyjazdu i wizyt", href: "/antalya" }, { label: "Jak oceniać opinie", href: "/opinie" }, { label: "Zdjęcia przed i po", href: "/przed-i-po" }, { label: "Opieka po leczeniu i powrocie do Polski", href: "/poradniki/opieka-po-leczeniu" }, { label: "Cennik kliniki i koszt leczenia", href: "/koszt" }]
  },
  metodologia: {
    slug: "metodologia", published: "2026-10-02", lastUpdated: "2026-10-02", title: "Metodologia serwisu",
    description: "Jak zbieramy, sprawdzamy i oznaczamy informacje w serwisie Zęby w Turcji: źródła, ceny, recenzja medyczna, oceny zewnętrzne, daty i korekty.",
    eyebrow: "Transparentność", h1: "Metodologia serwisu",
    lead: "Ta strona zbiera w jednym miejscu zasady, według których powstają i są oznaczane treści serwisu. Szczegóły opisują polityka redakcyjna i strona o weryfikacji medycznej.",
    answer: "Tekst przygotowuje redakcja, źródło musi bezpośrednio potwierdzać informację, ceny pochodzą z cennika kliniki z datą, a recenzja medyczna jest przypisana do konkretnej strony i znika po zmianie treści do czasu ponownego potwierdzenia.",
    sections: [
      { title: "Źródła", bullets: ["każde źródło musi bezpośrednio potwierdzać informację, przy której zostało podane", "w sprawach praw pacjenta i konsumenta korzystamy z instytucji publicznych, takich jak pacjent.gov.pl, NFZ, UOKiK i Europejskie Centrum Konsumenckie", "nie tworzymy nieistniejących ekspertów, cen, opinii ani statystyk", "źródła widoczne są na stronie w sekcji „Źródła i podstawa informacji”"] },
      { title: "Ceny i kurs walut", paragraphs: ["Ceny pochodzą z cennika kliniki, są podane w EUR i mają widoczną datę aktualizacji. Przeliczenie na PLN jest orientacyjne i opiera się na kursie z podaną datą. Cena pozycji z cennika nie jest ceną całego leczenia ani pakietu."] },
      { title: "Recenzja medyczna", paragraphs: ["Recenzent jest przypisany do konkretnych stron, a status i data recenzji są widoczne na stronie. Jeżeli strona zostanie zmieniona po dacie recenzji, oznaczenie „zweryfikowano” znika automatycznie do czasu ponownego potwierdzenia. Aktualny status pokazuje strona Eksperci."] },
      { title: "Oceny i opinie zewnętrzne", paragraphs: ["Oceny z Trustpilot i Map Google pokazujemy jako dane zewnętrzne, z datą odczytu i linkiem do profilu. Nie traktujemy ich jako oceny medycznej ani jako własnej oceny serwisu."] },
      { title: "Daty i aktualizacje", paragraphs: ["Każda strona treści pokazuje datę publikacji i aktualizacji w panelu informacji o treści. Datę aktualizacji zmieniamy po istotnej korekcie informacji."] },
      { title: "Korekty", paragraphs: ["Błędy i nieaktualne informacje można zgłaszać przez stronę kontaktową. Zasady i dziennik wprowadzonych zmian opisuje strona o korektach."] },
      { title: "Czego serwis nie robi", paragraphs: ["Serwis nie diagnozuje, nie kwalifikuje do zabiegu i nie udziela indywidualnej porady medycznej. Ostateczną decyzję podejmuje pacjent wspólnie z lekarzem po badaniu."] }
    ],
    sources: [{ label: "Polityka redakcyjna", href: "/polityka-redakcyjna" }, { label: "Weryfikacja medyczna", href: "/weryfikacja-medyczna" }, { label: "Eksperci i status recenzji stron", href: "/eksperci" }, { label: "Cennik kliniki i koszt leczenia", href: "/koszt" }, { label: "Korekty i zgłaszanie błędów", href: "/korekty" }]
  },
  "wlasciciel-serwisu": {
    slug: "wlasciciel-serwisu", published: "2026-10-02", lastUpdated: "2026-10-02", title: "Właściciel serwisu",
    description: "Kto jest właścicielem serwisu Zęby w Turcji: dane operatora, cel komercyjny, powiązanie z kliniką Akdeniz Dental i z recenzentami medycznymi.",
    eyebrow: "Transparentność", h1: "Właściciel serwisu",
    lead: "Serwis informacyjny o leczeniu zębów w Turcji prowadzi spółka, która prowadzi także klinikę Akdeniz Dental w Antalyi. Ta strona opisuje to powiązanie wprost.",
    answer: `Serwis prowadzi spółka ${OPERATOR.legalName ?? "operator serwisu"}, która prowadzi także klinikę Akdeniz Dental. Serwis ma cel komercyjny i nie jest niezależnym rankingiem klinik.`,
    sections: [
      { title: "Operator serwisu", paragraphs: [`Operatorem serwisu jest ${OPERATOR.legalName ?? "operator serwisu"}${OPERATOR.streetAddress ? `, ${OPERATOR.streetAddress}, ${[OPERATOR.postalCode, OPERATOR.locality].filter(Boolean).join(" ")}, ${OPERATOR.region ?? ""}, ${OPERATOR.country ?? ""}` : ""}. Dane operatora są widoczne także na stronie „O serwisie”.`] },
      { title: "Cel komercyjny", paragraphs: ["Serwis jest serwisem informacyjnym o celu komercyjnym. Pomaga pacjentom przygotować się do decyzji i zachęca do wysłania zapytania o bezpłatną wstępną ocenę. Zgłoszenia z formularza trafiają do operatora."] },
      { title: "Powiązanie z kliniką", paragraphs: ["Operator prowadzi klinikę Akdeniz Dental w Antalyi, dlatego nie przedstawiamy serwisu jako neutralnego rankingu ani porównywarki. Recenzenci medyczni serwisu są właścicielami lub współwłaścicielami tej kliniki, co opisujemy przy ich profilach."] },
      { title: "Gdzie szukać więcej informacji", paragraphs: ["Zasady powstawania treści opisują polityka redakcyjna i metodologia. Pytania o własność serwisu możesz zadać przez stronę kontaktową."] }
    ],
    sources: [{ label: "O serwisie: operator i relacja z kliniką", href: "/o-nas" }, { label: "Polityka redakcyjna: konflikt interesów", href: "/polityka-redakcyjna" }, { label: "Eksperci: powiązania recenzentów z kliniką", href: "/eksperci" }, { label: "Nasi lekarze: zespół kliniki", href: "/nasi-lekarze" }, { label: "Akdeniz Dental: oficjalna strona kliniki", href: "https://akdenizdental.com" }]
  },
  korekty: {
    slug: "korekty", published: "2026-10-02", lastUpdated: "2026-10-02", title: "Korekty i zgłaszanie błędów",
    description: "Jak zgłosić błąd lub nieaktualną informację w serwisie Zęby w Turcji, jak sprawdzamy zgłoszenia i jakie zmiany wprowadziliśmy w treściach.",
    eyebrow: "Transparentność", h1: "Korekty i zgłaszanie błędów",
    lead: "Błąd merytoryczny, nieaktualną cenę lub zastrzeżenie do treści możesz zgłosić przez stronę kontaktową. Poniżej opisujemy, co dzieje się ze zgłoszeniem, oraz lista zmian wprowadzonych w treściach.",
    answer: "Zgłoś błąd przez stronę kontaktową, podając adres strony i fragment. Sprawdzamy źródło i zakres poprawki, a data aktualizacji zmienia się po istotnej korekcie. Zmiana treści klinicznej unieważnia oznaczenie recenzji do ponownego potwierdzenia.",
    sections: [
      { title: "Jak zgłosić błąd", bullets: ["wejdź na stronę kontaktową i opisz zgłoszenie", "podaj adres strony i fragment, którego dotyczy uwaga", "wskaż źródło, jeśli je masz", "nie przesyłaj dokumentacji medycznej przez formularz"] },
      { title: "Jak sprawdzamy zgłoszenie", paragraphs: ["Redakcja sprawdza zgłoszenie ze źródłem i zakres poprawki. Datę aktualizacji strony zmieniamy dopiero po wprowadzeniu istotnej korekty. Treści kliniczne wymagają ponownej oceny recenzenta, zanim zostaną oznaczone jako zweryfikowane."] },
      { title: "Co dzieje się z oznaczeniem recenzji", paragraphs: ["Po zmianie strony po dacie recenzji oznaczenie „zweryfikowano” znika automatycznie, a panel informacji o treści pokazuje, że poprzednia recenzja nie obejmuje zmian. Oznaczenie wraca po nowej recenzji z potwierdzoną datą."] },
      { title: "Dziennik korekt", bullets: ["3 października 2026: dodaliśmy pytania o ceny dodatkowych zabiegów, wybór kliniki i organizację wyjazdu oraz poradnik o czytaniu rankingów klinik; nie publikujemy własnego rankingu klinik", "3 października 2026: opublikowaliśmy stronę z przeliczeniem wybranych pozycji cennika na funty (kurs 0,85, źródło: Yahoo Finance, odczyt właściciela serwisu, zaokrąglony do dwóch miejsc)", "3 października 2026: dodaliśmy sekcję „Dla Polaków w UK” z informacją o ubezpieczeniu, walucie i kontroli po powrocie oraz poradnik o sposobach płatności; serwis nie oferuje ani nie pośredniczy w kredytach, a w polityce prywatności, reklamacjach i regulaminie dopisaliśmy informacje dla osób z Wielkiej Brytanii", "3 października 2026: uzupełniliśmy strony o pytania pacjentów dotyczące leczenia w Turcji (czy się opłaca, czy warto, gdzie robić zęby, opinie) i dodaliśmy poradnik „Tureckie zęby”; nie dodaliśmy cen leczenia w Polsce ani rankingu klinik, bo nie mamy zweryfikowanych danych", "2 października 2026: przepisaliśmy regulamin, politykę prywatności, politykę cookies i stronę reklamacji (ryzyka i brak gwarancji, ocena zgłoszeń leczenia przez klinikę, zasady przekazywania danych); serwis nie zapisuje już żadnych danych na urządzeniu użytkownika", "2 października 2026: w polityce prywatności opisaliśmy dane pacjentów kliniki przetwarzane poza serwisem oraz zasady publikacji przypadków, opinii i statystyk", "2 października 2026: opublikowaliśmy politykę prywatności, regulamin, politykę cookies i stronę reklamacji; dodaliśmy oznaczenie „Informacja komercyjna” i historię zmian przy stronach; uruchomiliśmy bezcookie'ową analitykę Vercel", "2 października 2026: strony „All-on-4” i „Cała szczęka” uzupełniono o sekcję o piśmiennictwie i źródło; recenzenci potwierdzili zaktualizowany tekst tego samego dnia", "2 października 2026: opublikowaliśmy dane operatora serwisu i wyjaśniliśmy, że operator prowadzi także klinikę Akdeniz Dental", "2 października 2026: zastąpiliśmy określenie „klinika partnerska” sformułowaniem „klinika prowadzona przez operatora serwisu”, aby odzwierciedlić to powiązanie"] }
    ],
    sources: [{ label: "Kontakt", href: "/kontakt" }, { label: "Polityka redakcyjna: zgłaszanie i dokumentowanie korekt", href: "/polityka-redakcyjna" }, { label: "Weryfikacja medyczna: co się dzieje po zmianie treści", href: "/weryfikacja-medyczna" }, { label: "Metodologia serwisu", href: "/metodologia" }]
  },
  "weryfikacja-medyczna": {
    slug: "weryfikacja-medyczna", title: "Weryfikacja medyczna treści", description: "Zasady weryfikacji medycznej treści stomatologicznych w serwisie Zęby w Turcji: rola recenzenta, zakres recenzji i status poszczególnych stron.",
    lastUpdated: "2026-10-02",
    sources: [{ label: "Polityka redakcyjna: autorstwo, źródła i korekty", href: "/polityka-redakcyjna" }, { label: "Eksperci: profile recenzentów i lista zrecenzowanych stron", href: "/eksperci" }, { label: "Nasi lekarze: zespół kliniki prowadzonej przez operatora serwisu", href: "/nasi-lekarze" }, { label: "O serwisie: cel komercyjny i relacja z kliniką", href: "/o-nas" }],
    eyebrow: "Bezpieczeństwo informacji", h1: "Weryfikacja medyczna",
    lead: "Treści medyczne powinny zostać ocenione przez osobę o potwierdzonych kwalifikacjach przed oznaczeniem ich jako zweryfikowane.",
    answer: "Autor redakcyjny przygotowuje tekst; recenzent medyczny sprawdza informacje stomatologiczne. Status jest przypisywany osobno każdej stronie wraz z datą rzeczywistej recenzji. Bez potwierdzonej daty nie publikujemy imiennego oznaczenia „zweryfikowano”.",
    sections: [
      { title: "Autor i recenzent", paragraphs: ["Redakcja serwisu pozostaje autorem treści. Recenzent medyczny sprawdza odpowiedniość merytoryczną informacji stomatologicznych na konkretnej stronie; nie staje się jej autorem przez samą recenzję. Przy każdej stronie podajemy jej własny status. Nazwisko recenzenta i datę pokazujemy dopiero po potwierdzeniu tych informacji."] },
      { title: "Planowany proces", bullets: ["potwierdzenie tożsamości i kwalifikacji recenzenta", "ocena definicji, ryzyk, alternatyw i ograniczeń", "weryfikacja źródeł oraz zgodności treści z widoczną ofertą", "udokumentowanie daty recenzji i zakresu zmian"] },
      { title: "Zakres i aktualizacja recenzji", paragraphs: ["Recenzent z potwierdzonymi kwalifikacjami ocenia definicje, wskazania, ograniczenia, ryzyko i zgodność przywołanych źródeł. Ocena artykułu nie stanowi diagnozy pacjenta, indywidualnej porady, zalecenia leczenia dla każdego czytelnika, gwarancji wyniku ani poparcia wszystkich komercyjnych informacji w serwisie. Po istotnej zmianie informacji medycznej status recenzji musi zostać zweryfikowany ponownie; błędy można zgłaszać przez stronę kontaktową."] },
      { title: "Jak czytać oznaczenia na stronach", cards: [
        { title: "Treść zweryfikowana medycznie", text: "Podane są nazwisko recenzenta i data faktycznej recenzji tej konkretnej strony." },
        { title: "Recenzja oczekuje na potwierdzenie daty", text: "Recenzent jest przypisany, ale data recenzji nie została jeszcze potwierdzona." },
        { title: "Recenzja jeszcze nieprzeprowadzona", text: "Strona ma tylko autora redakcyjnego. Nie traktuj jej jako zweryfikowanej." }
      ]},
      { title: "Co się dzieje po zmianie treści", paragraphs: ["Jeżeli strona zostanie zmieniona po dacie recenzji, oznaczenie „zweryfikowano” znika automatycznie, a panel informacji o treści pokazuje, że poprzednia recenzja nie obejmuje zmian i oczekuje na ponowne potwierdzenie. Oznaczenie wraca dopiero po nowej recenzji z potwierdzoną datą."] },
      { title: "Aktualny status stron", paragraphs: ["Pełną, aktualną listę stron, ich recenzentów i statusów pokazuje strona Eksperci. Recenzent jest przypisany do konkretnych stron, a nie do całego serwisu."] },
      { title: "Powiązanie recenzentów z kliniką", paragraphs: ["Recenzenci medyczni są związani z kliniką Akdeniz Dental prowadzoną przez operatora serwisu. Recenzja nie oznacza niezależnej oceny kliniki ani oferty. Aktualną listę zrecenzowanych stron znajdziesz w profilach recenzentów w sekcji Eksperci."] },
      { title: "Czego serwis nie robi", paragraphs: ["Serwis nie diagnozuje, nie kwalifikuje do zabiegu i nie udziela indywidualnej porady medycznej. Ostateczną decyzję podejmuje pacjent wspólnie z uprawnionym lekarzem po badaniu."] }
    ]
  },
  ...legalPages,
  ...(credentialsPublished ? {
    "dokumenty-i-licencje": {
      slug: "dokumenty-i-licencje", published: "2026-10-30", lastUpdated: "2026-10-30", title: "Dokumenty i licencje kliniki Akdeniz Dental",
      description: "Dokumenty kliniki Akdeniz Dental: zezwolenia, wpisy rejestrowe i dane lekarzy z numerami oraz linkami do rejestrów, w których można je sprawdzić samodzielnie.",
      eyebrow: "Transparentność", h1: "Dokumenty i licencje kliniki",
      lead: "Klinika Akdeniz Dental prowadzona przez operatora serwisu może wykazać się dokumentami. Publikujemy tu tylko te, które porównaliśmy z oficjalnym źródłem.",
      answer: "Publikujemy wyłącznie dokumenty i wpisy rejestrowe sprawdzone w oficjalnym źródle, z numerem, datą sprawdzenia i linkiem do rejestru. Dane pacjentów nie są publikowane. Brak pozycji oznacza brak potwierdzenia na stronie, a nie brak dokumentu.",
      sections: [
        { title: "Jak sprawdzamy dokumenty", bullets: ["porównujemy numer i daty z oficjalnym dokumentem lub rejestrem", "przy każdej pozycji podajemy datę ostatniego sprawdzenia", "skany mają zasłonięte dane osobowe", "wygasły dokument usuwamy lub oznaczamy po sprawdzeniu"] },
        { title: "Jak sprawdzić samodzielnie", paragraphs: ["Przy pozycjach z linkiem możesz otworzyć rejestr instytucji wydającej dokument i porównać numer. Jeśli wpisu nie da się znaleźć, zapytaj klinikę o dokument przed wpłatą zaliczki. Listę pytań przed wpłatą znajdziesz w przewodniku o wyborze kliniki."] },
        { title: "Czego tu nie publikujemy", bullets: ["danych pacjentów, w tym paszportów, lotów i dokumentacji medycznej", "dokumentów, których nie da się porównać z oficjalnym źródłem", "zapewnień o jakości leczenia; dokument nie gwarantuje wyniku"] }
      ],
      sources: [...clinicCredentials.filter((credential) => credential.verifyUrl).map((credential) => ({ label: `${credential.title}: ${credential.issuer}`, href: credential.verifyUrl! })), { label: "Jak wybrać klinikę w Turcji", href: "/jak-wybrac-klinike" }, { label: "Właściciel serwisu", href: "/wlasciciel-serwisu" }, { label: "Metodologia: jak sprawdzamy informacje", href: "/metodologia" }, { label: "Korekty i zgłaszanie błędów", href: "/korekty" }]
    }
  } : {})
};

export const legalSlugs = ["polityka-prywatnosci", "cookies", "regulamin", "reklamacje"];

export type NavLink = { label: string; href: string };
/** Treatment pages grouped under one "Leczenie" menu so the header stays short and every treatment is one click away. */
export const treatmentNav: NavLink[] = [
  { label: "Implanty", href: "/implanty" }, { label: "Korony cyrkonowe", href: "/korony-cyrkonowe" }, { label: "Licówki", href: "/licowki" },
  { label: "Cała szczęka", href: "/cala-szczeka" }, { label: "All-on-4", href: "/all-on-4" }
];
export const primaryNav: { before: NavLink[]; after: NavLink[] } = {
  before: [{ label: "Poradniki", href: "/poradniki" }, { label: "Koszt", href: "/koszt" }],
  after: [{ label: "Opinie", href: "/opinie" }, { label: "Antalya", href: "/antalya" }]
};
