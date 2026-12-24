import { PRIMARY_CTA } from "@/lib/cta";
import Link from "next/link";
import Image from "next/image";
import { GuideNextSteps } from "./guide-next-steps";
import { GuidePrices } from "./guide-prices";
import { guideAssessmentHref } from "@/lib/guides";
import { Fragment } from "react";
import { ExitIntentOffer } from "./exit-intent-offer";
import type { PageContent } from "@/lib/site";
import { legalSlugs } from "@/lib/site";
import { pageHistory } from "@/lib/page-history";
import { OPERATOR_DISCLOSURE } from "@/lib/operator";
import { PUBLISHED_ISO_DATE, SITE_URL, UPDATED_ISO_DATE } from "@/lib/site";
import { Breadcrumbs } from "./breadcrumbs";
import { reviewFor, approvedReviewer } from "@/lib/medical-review";
import { PRICING_UPDATED_ISO_DATE, priceItems, pricesForPage } from "@/lib/pricing";
import { LeadForm } from "./lead-form";
import { TrackedLink } from "./tracked-link";
import { DirectAnswerVisual, SectionVisual } from "./visual-guides";
import { BeforeAfterCaseHub } from "./case-gallery";
import { AntalyaJourneyImages } from "./context-images";
import { TrustPanel } from "./trust-panel";
import { PriceList } from "./price-list";
import { TreatmentWhatsappCta } from "./treatment-whatsapp-cta";
import { TrustLeadCta } from "./trust-lead-cta";
import { ClinicProfiles } from "./clinic-profiles";
import { CLINIC_ID } from "@/lib/clinic-profiles";
import { PolishReviewsSection } from "./polish-reviews-section";
import { OperatorDetails } from "./operator-details";
import { OpeningHours } from "./opening-hours";
import { CredentialList } from "./credential-list";
import { GbpPrices } from "./gbp-prices";
import { isUkSlug, ukArticles } from "@/lib/uk";
import { gbpPublished } from "@/lib/pricing";
import { clinicCredentials } from "@/lib/credentials";
import { SourceList } from "./source-list";
import { caseImages } from "@/lib/gallery";
import { TreatmentCostScope } from "./treatment-cost-scope";
import { ContentFigure } from "./content-figure";
import { figuresAfter } from "@/lib/page-figures";
import { ExpertQuote } from "@/components/expert-quotes";
import { EntitySchema } from "@/components/entity-schema";

/** URL fragment for a section heading: lower case, Polish letters transliterated. */
function sectionId(title: string) {
  return title.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const contextualLinks: Record<string, { href: string; label: string; text: string }[]> = {
  "uk/szkocja": [
    { href: "/implanty", label: "Implanty", text: "Co obejmuje cena implantu i jak wygląda pełny plan implantologiczny." },
    { href: "/all-on-4", label: "All-on-4", text: "Dlaczego nazwa metody nie wystarcza do porównania ofert." },
    { href: "/cala-szczeka", label: "Cała szczęka", text: "All-on-4, All-on-6 i inne drogi pełnej odbudowy uzębienia." },
    { href: "/korony-cyrkonowe", label: "Korony cyrkonowe", text: "Zakres leczenia i przykładowe sumy w EUR i PLN." },
    { href: "/licowki", label: "Licówki i leczenie estetyczne", text: "Licówki a korony: od czego zależy zakres i cena." },
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    ...(gbpPublished ? [{ href: "/uk/ceny-leczenia-zebow-w-turcji-w-funtach", label: "Ceny w funtach", text: "Wybrane pozycje cennika przeliczone na GBP po kursie z podanej daty." }] : []),
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." },
    { href: "/poradniki/opieka-po-leczeniu", label: "Opieka po leczeniu", text: "Dokumentacja i kontrola po powrocie." },
    { href: "/uk/jak-zaplacic-za-leczenie-zebow-w-turcji", label: "Jak zapłacić mieszkając w UK", text: "Opcje płatności, ich ryzyka i pytania przed wpłatą." },
    { href: "/uk/finansowanie-leczenia-zebow-w-turcji", label: "Finansowanie leczenia", text: "Jak działa finansowanie przez partnera, czego nie obiecujemy i o co zapytać." },
    { href: "/jak-wybrac-klinike", label: "Jak wybrać klinikę", text: "Lista pytań przed wpłatą zaliczki." }
  ],
  uk: [
    { href: "/uk/jak-zaplacic-za-leczenie-zebow-w-turcji", label: "Jak zapłacić mieszkając w UK", text: "Opcje płatności, ich ryzyka i pytania przed wpłatą." },
    { href: "/uk/finansowanie-leczenia-zebow-w-turcji", label: "Finansowanie leczenia", text: "Jak działa finansowanie przez partnera, czego nie obiecujemy i o co zapytać." },
    ...(ukArticles["szkocja"] ? [{ href: "/uk/szkocja", label: "Dla Polaków w Szkocji", text: "Podróż, dwa pobyty, NHS Scotland i kontrola po powrocie." }] : []),
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    { href: "/antalya", label: "Plan wyjazdu do Antalyi", text: "Przygotowanie, wizyty i pobyt na miejscu." },
    { href: "/poradniki/opieka-po-leczeniu", label: "Opieka po leczeniu", text: "Dokumentacja i kontrola po powrocie." },
    { href: "/jak-wybrac-klinike", label: "Jak wybrać klinikę", text: "Lista pytań przed wpłatą zaliczki." },
    ...(gbpPublished ? [{ href: "/uk/ceny-leczenia-zebow-w-turcji-w-funtach", label: "Ceny w funtach", text: "Wybrane pozycje cennika przeliczone na GBP po kursie z podaną datą." }] : [])
  ],
  "uk/ceny-leczenia-zebow-w-turcji-w-funtach": [
    ...(ukArticles["szkocja"] ? [{ href: "/uk/szkocja", label: "Dla Polaków w Szkocji", text: "Podróż, dwa pobyty, NHS Scotland i kontrola po powrocie." }] : []),
    { href: "/uk", label: "Dla Polaków w UK", text: "GHIC, polisa, waluta i kontrola po powrocie." },
    { href: "/uk/jak-zaplacic-za-leczenie-zebow-w-turcji", label: "Jak zapłacić mieszkając w UK", text: "Opcje płatności, ich ryzyka i pytania przed wpłatą." },
    { href: "/uk/finansowanie-leczenia-zebow-w-turcji", label: "Finansowanie leczenia", text: "Jak działa finansowanie przez partnera, czego nie obiecujemy i o co zapytać." },
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." }
  ],
  "uk/finansowanie-leczenia-zebow-w-turcji": [
    ...(ukArticles["szkocja"] ? [{ href: "/uk/szkocja", label: "Dla Polaków w Szkocji", text: "Podróż, dwa pobyty, NHS Scotland i kontrola po powrocie." }] : []),
    { href: "/uk", label: "Dla Polaków w UK", text: "GHIC, polisa, waluta i kontrola po powrocie." },
    { href: "/uk/jak-zaplacic-za-leczenie-zebow-w-turcji", label: "Jak zapłacić mieszkając w UK", text: "Opcje płatności, ich ryzyka i pytania przed wpłatą." },
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." },
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    { href: "/jak-wybrac-klinike", label: "Zaliczka, zadatek i zwrot", text: "Co ustalić na piśmie przed wpłatą." },
    ...(gbpPublished ? [{ href: "/uk/ceny-leczenia-zebow-w-turcji-w-funtach", label: "Ceny w funtach", text: "Wybrane pozycje cennika przeliczone na GBP." }] : [])
  ],
  "uk/jak-zaplacic-za-leczenie-zebow-w-turcji": [
    ...(ukArticles["szkocja"] ? [{ href: "/uk/szkocja", label: "Dla Polaków w Szkocji", text: "Podróż, dwa pobyty, NHS Scotland i kontrola po powrocie." }] : []),
    { href: "/uk", label: "Dla Polaków w UK", text: "GHIC, polisa, waluta i kontrola po powrocie." },
    { href: "/uk/finansowanie-leczenia-zebow-w-turcji", label: "Finansowanie leczenia", text: "Jak działa finansowanie przez partnera, czego nie obiecujemy i o co zapytać." },
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." },
    { href: "/jak-wybrac-klinike", label: "Zaliczka, zadatek i zwrot", text: "Co ustalić na piśmie przed wpłatą." },
    ...(gbpPublished ? [{ href: "/uk/ceny-leczenia-zebow-w-turcji-w-funtach", label: "Ceny w funtach", text: "Wybrane pozycje cennika przeliczone na GBP." }] : [])
  ],
  "korony-cyrkonowe": [
    { href: "/koszt", label: "Pełny cennik", text: "Sprawdź ceny dodatkowego leczenia i zasady wyceny." },
    { href: "/licowki", label: "Licówki a korony", text: "Porównaj różne rodzaje odbudowy." },
    { href: "/implanty#zakres-implantu", label: "Korona na implancie", text: "Sprawdź elementy pełnej odbudowy na implancie." },
    { href: "/poradniki/licowki-czy-korony", label: "Licówki czy korony", text: "Jak wybrać rodzaj odbudowy i na co zwrócić uwagę przy cenie." }
  ],
  koszt: [
    { href: "/korony-cyrkonowe", label: "Korony cyrkonowe", text: "Cena 150 EUR, zakres i przykładowe sumy w EUR i PLN." },
    { href: "/implanty", label: "Koszt implantów", text: "Sprawdź, co składa się na pełny plan implantologiczny." },
    { href: "/licowki", label: "Koszt licówek", text: "Zobacz, od czego zależy zakres i cena leczenia estetycznego." },
    { href: "/cala-szczeka", label: "Cała szczęka", text: "Poznaj różne drogi pełnej odbudowy uzębienia." },
    { href: "/all-on-4", label: "All-on-4", text: "Sprawdź, dlaczego nazwa metody nie wystarcza do porównania ofert." },
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Policz leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." },
    { href: "/antalya", label: "Zęby w Turcji w Antalyi", text: "Plan wizyt, godziny kliniki i to, co ustalić przed wyjazdem." },
    { href: "/poradniki/pakiety-leczenia-zebow", label: "Pakiety leczenia", text: "Co sprawdzić w pakiecie: zakres ceny, wyłączenia, hotel i transfery." },
    { href: "/poradniki/licowki-czy-korony", label: "Licówki czy korony", text: "Jak wybrać odbudowę i co wpływa na cenę." },
    { href: "/opinie", label: "Jak oceniać opinie", text: "Oceny kliniki z datą odczytu i zasady czytania opinii pacjentów." }
  ],
  implanty: [
    { href: "/korony-cyrkonowe", label: "Korony cyrkonowe", text: "Cena 150 EUR, zakres i przykładowe sumy w EUR i PLN." },
    { href: "/koszt", label: "Jak porównać wyceny", text: "Porównaj zakres, materiały, etapy i opiekę po leczeniu." },
    { href: "/cala-szczeka", label: "Pełna odbudowa", text: "Zobacz, kiedy potrzeba pacjenta wykracza poza pojedyncze implanty." },
    { href: "/all-on-4", label: "All-on-4", text: "Przejdź do osobnego przewodnika po pełnołukowej odbudowie." }
  ],
  licowki: [
    { href: "/korony-cyrkonowe", label: "Korony cyrkonowe", text: "Cena 150 EUR, zakres i przykładowe sumy w EUR i PLN." },
    { href: "/koszt", label: "Jak czytać wycenę", text: "Sprawdź zakres, materiał i możliwe koszty dodatkowe." },
    { href: "/przed-i-po", label: "Jak oceniać efekty", text: "Dowiedz się, czego nie pokazują same fotografie." },
    { href: "/jak-wybrac-klinike", label: "Wybór kliniki", text: "Przejdź przez pytania o lekarza, plan i alternatywy." }
  ],
  "cala-szczeka": [
    { href: "/korony-cyrkonowe", label: "Korony cyrkonowe", text: "Cena 150 EUR, zakres i przykładowe sumy w EUR i PLN." },
    { href: "/implanty", label: "Implanty", text: "Poznaj ogólne zasady kwalifikacji do leczenia implantologicznego." },
    { href: "/all-on-4", label: "All-on-4", text: "Sprawdź szczegóły jednej z możliwych koncepcji pełnołukowych." },
    { href: "/koszt", label: "Pełny koszt leczenia", text: "Porównaj oferty według zakresu, etapów i opieki po powrocie." }
  ],
  "all-on-4": [
    { href: "/cala-szczeka", label: "Cała szczęka", text: "Poznaj inne możliwości odbudowy całego łuku zębowego." },
    { href: "/implanty", label: "Implanty", text: "Poznaj szerszy kontekst leczenia implantologicznego." },
    { href: "/koszt", label: "Porównanie ofert", text: "Sprawdź elementy, które powinny znaleźć się w wycenie." }
  ],
  opinie: [
    { href: "/jak-wybrac-klinike", label: "Lista kontroli kliniki", text: "Zweryfikuj lekarza, placówkę, plan i odpowiedzialność." },
    { href: "/przed-i-po", label: "Przed i po", text: "Sprawdź zasady oceny materiałów wizualnych." },
    { href: "/koszt", label: "Porównanie wycen", text: "Nie oceniaj oferty tylko na podstawie opinii i ceny końcowej." },
    { href: "/poradniki/rankingi-klinik-dentystycznych-w-turcji", label: "Jak czytać rankingi klinik", text: "Kto tworzy rankingi, według jakich kryteriów i na czym zarabia." },
    { href: "/poradniki/tureckie-zeby", label: "Tureckie zęby", text: "Sprawdź, jakie problemy opisują stomatolodzy i jak ocenić ryzyko." },
    { href: "/antalya", label: "Zęby w Turcji w Antalyi", text: "Jak wygląda leczenie na miejscu: etapy, godziny kliniki i kontrola przed powrotem." }
  ],
  "przed-i-po": [
    { href: "/jak-wybrac-klinike", label: "Jak wybrać klinikę", text: "Sprawdź także lekarza i plan leczenia." },
    { href: "/opinie", label: "Jak oceniać opinie", text: "Odróżnij relację pacjenta od materiału reklamowego." },
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    { href: "/implanty", label: "Implanty", text: "Co obejmuje cena implantu i jak wygląda pełny plan leczenia." },
    { href: "/poradniki/licowki-czy-korony", label: "Licówki czy korony", text: "Jak czytać zdjęcia: różnice w zakresie odbudowy i przygotowaniu zębów." }
  ],
  kontakt: [
    { href: "/koszt", label: "Cennik i zasady wyceny", text: "Ceny pozycji w EUR i to, czego cena nie obejmuje." },
    { href: "/jak-wybrac-klinike", label: "Jak wybrać klinikę", text: "Lista pytań przed wpłatą zaliczki." },
    { href: "/antalya", label: "Leczenie w Antalyi", text: "Jak wygląda organizacja leczenia na miejscu i co sprawdzić przed wyjazdem." },
    { href: "/nasi-lekarze", label: "Nasi lekarze", text: "Zespół Akdeniz Dental, kliniki prowadzonej przez operatora serwisu." }
  ],
  antalya: [
    { href: "/koszt", label: "Koszt całego wyjazdu", text: "Uwzględnij leczenie, podróż, pobyt i możliwe korekty." },
    { href: "/jak-wybrac-klinike", label: "Wybór kliniki", text: "Sprawdź placówkę i odpowiedzialność przed rezerwacją lotu." },
    { href: "/implanty", label: "Implanty", text: "Zobacz, dlaczego leczenie może wymagać więcej niż jednego pobytu." },
    { href: "/poradniki/tureckie-zeby", label: "Tureckie zęby", text: "Sprawdź, jakie problemy opisują stomatolodzy i jak ocenić ryzyko." },
    { href: "/poradniki/calkowity-koszt-wyjazdu", label: "Budżet całego wyjazdu", text: "Leczenie, podróż, noclegi, kontrole i możliwy drugi pobyt." },
    { href: "/poradniki/pakiety-leczenia-zebow", label: "Pakiety leczenia", text: "Co sprawdzić w ofercie: zakres ceny, hotel, transfery i wyłączenia." },
    { href: "/poradniki/opieka-po-leczeniu", label: "Opieka po leczeniu", text: "Dokumentacja, kontrole i kontakt po powrocie do Polski." }
  ],
  "jak-wybrac-klinike": [
    { href: "/uk", label: "Dla Polaków w UK", text: "Co jest inne, gdy mieszkasz w Wielkiej Brytanii." },
    { href: "/opinie", label: "Jak oceniać opinie", text: "Sprawdź wiarygodność doświadczeń publikowanych w internecie." },
    { href: "/przed-i-po", label: "Jak oceniać zdjęcia", text: "Zobacz, czego materiały przed i po nie potwierdzają." },
    { href: "/koszt", label: "Jak porównać wyceny", text: "Ustal pełny zakres przed wpłatą zaliczki." },
    { href: "/poradniki/rankingi-klinik-dentystycznych-w-turcji", label: "Jak czytać rankingi klinik", text: "Kto tworzy rankingi, według jakich kryteriów i na czym zarabia." },
    { href: "/poradniki/tureckie-zeby", label: "Tureckie zęby", text: "Sprawdź, jakie problemy opisują stomatolodzy i jak ocenić ryzyko." }
  ]
};

export function PageTemplate({ page, formEnabled, guide = false, section }: { page: PageContent; formEnabled: boolean; guide?: boolean; section?: { label: string; href: string } }) {
  const uk = isUkSlug(page.slug);
  const pageUrl = `${SITE_URL}/${page.slug}`;
  const related = contextualLinks[page.slug] ?? [];
  const clinicGuide = page.slug === "jak-wybrac-klinike";
  const review = reviewFor(page.slug, page.lastUpdated ?? UPDATED_ISO_DATE);
  const reviewer = approvedReviewer(review);
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Strona główna", item: SITE_URL },
    ...(guide ? [{ "@type": "ListItem", position: 2, name: "Poradniki", item: `${SITE_URL}/poradniki` }] : []),
    ...(section ? [{ "@type": "ListItem", position: 2, name: section.label, item: `${SITE_URL}${section.href}` }] : []),
    { "@type": "ListItem", position: guide || section ? 3 : 2, name: page.h1, item: pageUrl }
  ]};
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": page.schemaType ?? "WebPage",
    "@id": `${pageUrl}#webpage`,
    name: page.h1,
    description: page.description,
    url: pageUrl,
    inLanguage: "pl-PL",
    ...(uk ? { audience: { "@type": "Audience", audienceType: "Polacy mieszkający w Wielkiej Brytanii", geographicArea: { "@type": "Country", name: "Wielka Brytania" } } } : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    datePublished: page.published ?? PUBLISHED_ISO_DATE,
    dateModified: review.lastUpdated,
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".page-hero h1", ".direct-answer"] },
    ...(page.sources?.length ? { citation: page.sources.map((source) => ({ "@type": "CreativeWork", name: source.label, url: source.href })) } : {}),
    ...(page.faq?.length ? { hasPart: { "@id": `${pageUrl}#faq` } } : {}),
    ...(reviewer && review.reviewStatus === "reviewed" ? { lastReviewed: review.reviewDate, reviewedBy: { "@id": `${SITE_URL}${reviewer.profileUrl}/#person` } } : {})
  };
  const articleSchema = guide || page.slug === "koszt" ? { "@context": "https://schema.org", "@type": "Article", "@id": `${pageUrl}#article`, headline: page.h1, description: page.description, url: pageUrl, mainEntityOfPage: { "@id": `${pageUrl}#webpage` }, inLanguage: "pl-PL", datePublished: page.published ?? PUBLISHED_ISO_DATE, dateModified: page.lastUpdated ?? UPDATED_ISO_DATE, author: { "@id": `${SITE_URL}/#organization` }, publisher: { "@id": `${SITE_URL}/#organization` }, citation: page.sources?.map((source) => source.href.startsWith("/") ? `${SITE_URL}${source.href}` : source.href) } : null;
  const faqSchema = page.faq ? { "@context": "https://schema.org", "@type": "FAQPage", "@id": `${pageUrl}#faq`, url: `${pageUrl}#faq`, inLanguage: "pl-PL", isPartOf: { "@id": `${pageUrl}#webpage` }, mainEntity: page.faq.map((item, index) => ({ "@type": "Question", "@id": `${pageUrl}#faq-${index + 1}`, url: `${pageUrl}#faq-${index + 1}`, name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) } : null;
  const priceSchema = page.slug === "koszt" ? { "@context": "https://schema.org", "@type": "ItemList", "@id": `${pageUrl}#cennik`, name: "Cennik kliniki Akdeniz Dental (pozycje w EUR)", itemListElement: priceItems.map((item, index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "Offer", name: item.label, price: item.eur.toFixed(2), priceCurrency: "EUR", validFrom: PRICING_UPDATED_ISO_DATE, description: "Cena pozycji z cennika kliniki, nie ceny całkowitej leczenia ani pakietu.", seller: { "@id": CLINIC_ID } } })) } : null;
  const gallerySchema = page.slug === "przed-i-po" ? { "@context": "https://schema.org", "@type": "ImageGallery", "@id": `${pageUrl}#galeria`, name: "Zdjęcia przed i po", url: pageUrl, inLanguage: "pl-PL", image: caseImages.map((item) => ({ "@type": "ImageObject", contentUrl: `${SITE_URL}${item.src}`, name: `${item.label}: uśmiech przed i po`, description: "Zdjęcie przed i po leczeniu. Zakres leczenia nie został zweryfikowany; wynik jest indywidualny.", width: item.size, height: item.size, encodingFormat: "image/webp" })) } : null;
  return (
    <>
      <EntitySchema mode={page.slug === "kontakt" ? "full" : "reference"} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {gallerySchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(gallerySchema) }} />}
      {priceSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(priceSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      {articleSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />}
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <main>
        <section className={`page-hero${clinicGuide ? " clinic-guide-hero" : ""}`}><div className={clinicGuide ? "shell clinic-guide-hero-grid" : "shell narrow"}><div>{guide ? <nav aria-label="Ścieżka nawigacji"><Link href="/">Strona główna</Link> / <Link href="/poradniki">Poradniki</Link> / {page.h1}</nav> : section ? <nav aria-label="Ścieżka nawigacji"><Link href="/">Strona główna</Link> / <Link href={section.href}>{section.label}</Link> / {page.h1}</nav> : <Breadcrumbs current={page.h1} />}<p className="eyebrow">{page.eyebrow}</p><h1>{page.h1}</h1><p className="lead">{page.lead}</p>{!legalSlugs.includes(page.slug) && OPERATOR_DISCLOSURE && <p className="commercial-note"><strong>Informacja komercyjna.</strong> {OPERATOR_DISCLOSURE} <Link href="/wlasciciel-serwisu">Właściciel serwisu</Link></p>}{guide && <p className="hero-partner">Klinika prowadzona przez operatora serwisu: Akdeniz Dental, Antalya, Turcja</p>}{(page.ctaLabel || guide) && <TrackedLink href={page.ctaHref ?? guideAssessmentHref(`/${page.slug}`, guide ? "guide_top" : (page.ctaEvent ?? "page_cta"))} event={guide ? "guide_contact_cta" : (page.ctaEvent ?? "page_cta")} tracking={guide ? { guide_source: `/${page.slug}`, cta_location: "guide_top" } : undefined} className="button">{page.form ? page.ctaLabel : page.ctaText ?? PRIMARY_CTA}</TrackedLink>}</div>{clinicGuide && <figure className="clinic-guide-hero-photo"><Image src="/images/klinika/portfolio-02b.webp" alt="Recepcja kliniki Akdeniz Dental w Antalyi z widocznym logo placówki" width={1200} height={1000} sizes="(max-width: 760px) calc(100vw - 28px), 480px" priority unoptimized /><figcaption>Akdeniz Dental · Antalya, Turcja</figcaption></figure>}</div></section>
        <article className={`shell content-layout${page.slug === "przed-i-po" ? " content-layout-cases" : ""}`}>
          <div className="article-main">
            {page.slug === "koszt" && <p className="page-updated"><strong>Ostatnia aktualizacja:</strong> {new Date(`${review.lastUpdated}T00:00:00Z`).toLocaleDateString("pl-PL", { timeZone: "UTC" })}</p>}
            <section className="direct-answer" aria-labelledby="direct-answer-title"><p className="mini-label">Krótka odpowiedź</p><h2 id="direct-answer-title">{page.answerTitle ?? `Krótko: ${page.h1}`}</h2><p>{page.slug === "kontakt" && formEnabled ? "Opisz krótko, czego potrzebujesz. Po otrzymaniu zapytania możemy wskazać, jakie informacje są potrzebne do wstępnej oceny. Plan leczenia ustala lekarz po badaniu." : page.answer}</p></section>
            {page.slug === "koszt" && <PriceList slug={page.slug} />}
            {page.slug === "koszt" && <p><Link className="text-link" href="/implanty">Sprawdź cenę implantu, łącznika i korony</Link></p>}
            {page.slug === "implanty" && <p><Link className="text-link" href="/koszt">Policz koszt leczenia i wszystkich wyjazdów</Link> · <Link className="text-link" href="/cala-szczeka">Porównaj opcje odbudowy całej szczęki</Link></p>}
            <DirectAnswerVisual slug={page.slug} />
            {page.slug !== "koszt" && <PriceList slug={page.slug} />}
            {(pricesForPage(page.slug).length > 0 || page.slug === "uk/ceny-leczenia-zebow-w-turcji-w-funtach") && <ExitIntentOffer slug={page.slug} leadSource={"OGZ-PL"} />}
            {(page.slug === "o-nas" || ["polityka-prywatnosci", "regulamin", "reklamacje", "cookies"].includes(page.slug)) && <OperatorDetails />}
            {page.slug === "reklamacje" && <TrustLeadCta location="reklamacje_page" title="Masz pytania przed leczeniem?" text="Jeśli dopiero planujesz leczenie i chcesz wiedzieć, jak wygląda opieka i kontakt z kliniką, napisz do nas po polsku." />}
            {page.slug === "kontakt" && <OperatorDetails showContact={false} />}
            {page.slug === "kontakt" && <OpeningHours />}
            {page.slug === "dokumenty-i-licencje" && <CredentialList credentials={clinicCredentials} />}
            {page.slug === "dokumenty-i-licencje" && <TrustLeadCta location="credentials_after_list" title="Dokumenty sprawdzone. Co dalej?" text="Zapytaj o wstępną wycenę leczenia w klinice, której wpis rejestrowy widzisz powyżej. Kontakt po polsku, bez zobowiązań." />}
            {page.slug === "opinie" && <ClinicProfiles />}
            {page.slug === "jak-wybrac-klinike" && <section className="content-section" aria-labelledby="clinic-reviews-pointer-title"><h2 id="clinic-reviews-pointer-title">Opinie o klinice operatora serwisu</h2><p>Oceny Akdeniz Dental Clinic w Mapach Google i na Trustpilot, wraz z datą odczytu i wskazówkami, jak je czytać, zebraliśmy na jednej stronie.</p><p><Link className="text-link" href="/opinie">Akdeniz Dental Clinic: opinie pacjentów</Link></p></section>}
            {page.slug === "opinie" && <PolishReviewsSection embedded />}
            {page.slug === "opinie" && <TrustLeadCta location="opinie_after_reviews" title="Sprawdziłeś opinie? Zapytaj o swój plan" text="Opisz po polsku, czego potrzebujesz. Odpowiemy z wstępną wyceną i kolejnymi krokami; ostateczny plan ustala lekarz po badaniu." />}
            {guide && <GuidePrices slug={page.slug} />}
            {page.slug === "uk/ceny-leczenia-zebow-w-turcji-w-funtach" && <GbpPrices />}
            <TreatmentCostScope slug={page.slug} />
            {page.slug === "koszt" && <ExpertQuote id="treatment-planning" />}
            {pricesForPage(page.slug).length > 0 && <TreatmentWhatsappCta slug={page.slug} />}
            {page.sections.map((section) => <Fragment key={section.title}><section className="content-section">
              <h2 id={sectionId(section.title)}>{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (clinicGuide && section.title.startsWith("20 pytań") ? <div className="clinic-checklist-groups">{[{ title: "Klinika i lekarz", start: 0, end: 4 }, { title: "Diagnostyka i plan leczenia", start: 4, end: 10 }, { title: "Cena, etapy i ryzyko", start: 10, end: 14 }, { title: "Opieka, dokumenty i warunki", start: 14, end: 20 }].map((group) => <div key={group.title}><h3>{group.title}</h3><ol start={group.start + 1}>{section.bullets!.slice(group.start, group.end).map((item) => <li key={item}>{item}</li>)}</ol></div>)}</div> : <ul className="check-list">{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>)}
              {section.cards && <div className={`cards${clinicGuide && section.title === "Czerwone flagi" ? " clinic-risk-cards" : ""}`}>{section.cards.map((card) => <div className="info-card" key={card.title}><p className="card-title">{card.title}</p><p>{card.text}</p></div>)}</div>}
              {section.table && <div className="table-wrap"><table><thead><tr>{section.table.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{section.table.rows.map((row) => <tr key={row.join("|")}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>}
              <SectionVisual slug={page.slug} sectionTitle={section.title} />
            </section>
              {figuresAfter(page.slug, section.title).map((figure) => <ContentFigure key={figure.src} figure={figure} />)}
              {page.slug === "przed-i-po" && section.title === "Jak czytać materiał przed i po" && <BeforeAfterCaseHub formEnabled={formEnabled} />}
              {page.slug === "antalya" && section.title === "Przed wyjazdem" && <AntalyaJourneyImages />}
            </Fragment>)}
            {page.form && <section className="content-section" id="assessment-form"><LeadForm enabled={formEnabled} /></section>}
            {page.faq && <section className="content-section" id="faq"><h2>Najczęstsze pytania</h2><div className="faq-list">{page.faq.map((item, index) => <details id={`faq-${index + 1}`} key={item.question}><summary><h3>{item.question}</h3></summary><p>{item.answer}</p></details>)}</div><p><Link className="text-link" href="/pytania-i-odpowiedzi">Wszystkie pytania pacjentów →</Link></p></section>}
            {page.sources && <SourceList sources={page.sources} />}
            {guide && <GuideNextSteps source={`/${page.slug}`} />}
            {!page.form && <nav className="content-section" aria-label="Biblioteka poradników"><Link className="text-link" href="/poradniki">Wszystkie poradniki dla pacjentów z Polski →</Link>{!guide && <p><Link href="/poradniki/leczenie-zebow-w-turcji">Od czego zacząć?</Link> · <Link href="/poradniki/calkowity-koszt-wyjazdu">Budżet całego wyjazdu</Link> · <Link href="/poradniki/opieka-po-leczeniu">Opieka po powrocie do Polski</Link></p>}</nav>}
            {related.length > 0 && <nav className="content-section related-guides" aria-label="Powiązane przewodniki"><h2>Powiązane przewodniki</h2><div className="related-grid">{related.map((item) => <TrackedLink href={item.href} key={item.href} event={item.href.startsWith("/koszt") ? "guide_to_pricing" : ["/implanty", "/korony-cyrkonowe", "/licowki", "/cala-szczeka", "/all-on-4"].some((href) => item.href.split("#")[0] === href) ? "guide_to_treatment" : "guide_open"} tracking={{ destination_path: item.href.split("#")[0] }}><strong>{item.label}</strong><span>{item.text}</span></TrackedLink>)}</div></nav>}
          </div>
          {!legalSlugs.includes(page.slug) && <TrustPanel review={review} reviewer={reviewer} published={page.published} history={pageHistory[page.slug]} />}
        </article>
        {!page.form && <section className="closing-cta"><div className="shell narrow"><p className="eyebrow">Indywidualny przypadek</p><h2>Najpierw ustal, jakie leczenie może być potrzebne</h2><p>Opisz, czego potrzebujesz. Nie przesyłaj dokumentacji medycznej, dopóki nie otrzymasz bezpiecznego kanału kontaktu.</p><TrackedLink href={guideAssessmentHref(`/${page.slug}`, guide ? "guide_bottom" : (page.ctaEvent ?? "page_cta"), "OGZ-PL")} event={guide ? "guide_contact_cta" : (page.ctaEvent ?? "page_cta")} tracking={guide ? { guide_source: `/${page.slug}`, cta_location: "guide_bottom" } : { lead_source: "OGZ-PL" }} className="button button-light">{page.ctaText ?? PRIMARY_CTA}</TrackedLink></div></section>}
      </main>
    </>
  );
}
