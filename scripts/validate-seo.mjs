import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const appDir = path.join(process.cwd(), ".next", "server", "app");
const failures = [];

function fail(message) {
  failures.push(message);
}

function matches(html, expression) {
  return [...html.matchAll(expression)].map((match) => match[1]);
}

function normalisePath(href) {
  const clean = href.split("#")[0].split("?")[0];
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
}

async function htmlFiles(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(async (entry) => entry.isDirectory()
    ? htmlFiles(path.join(directory, entry.name), `${prefix}${entry.name}/`)
    : entry.name.endsWith(".html") && !["_not-found.html", "_global-error.html"].includes(entry.name) ? [`${prefix}${entry.name}`] : []));
  return groups.flat();
}
const files = await htmlFiles(appDir);
if (!files.includes("index.html")) fail("Missing prerendered homepage.");

const routeFiles = new Map(files.map((file) => [file === "index.html" ? "/" : `/${file.slice(0, -5)}`, file]));
const knownRoutes = new Set(routeFiles.keys());
const sitemap = await readFile(path.join(appDir, "sitemap.xml.body"), "utf8");
const robots = await readFile(path.join(appDir, "robots.txt.body"), "utf8");
const sitemapUrls = matches(sitemap, /<loc>([^<]+)<\/loc>/g);
const sitemapPaths = new Set(sitemapUrls.map((url) => normalisePath(new URL(url).pathname)));
const sitemapOrigin = sitemapUrls[0] ? new URL(sitemapUrls[0]).origin : null;
const canonicalOwners = new Map();
const titleOwners = new Map();
const descriptionOwners = new Map();

if (!sitemapOrigin) fail("Sitemap has no absolute URLs.");
if (!robots.includes("Sitemap:")) fail("robots.txt does not advertise the sitemap.");
if (/^Host:/im.test(robots)) fail("robots.txt contains the unsupported Host directive.");
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "OAI-SearchBot", "Google-Extended", "DuckAssistBot", "Amazonbot", "MistralAI-User", "Meta-ExternalAgent", "Bingbot", "ChatGPT-User", "Claude-SearchBot", "Perplexity-User", "Applebot-Extended"]) {
  if (!robots.includes(`User-Agent: ${bot}`)) fail(`robots.txt lacks an explicit rule for ${bot}.`);
}
const llms = await readFile(path.join(appDir, "llms.txt.body"), "utf8");
for (const url of matches(llms, /\]\((https:\/\/[^)\s]+)\)/g)) {
  const parsed = new URL(url);
  if (parsed.origin !== sitemapOrigin) continue;
  const linked = normalisePath(parsed.pathname);
  if (/^\/(llms-full\.txt|content-provenance\.json|clinic-verification\.json|citation-kit\.json|dane\/cennik-kliniki\.(csv|json)|sitemap\.xml|feed\.xml)$/.test(linked)) continue;
  if (!sitemapPaths.has(linked)) fail(`llms.txt links to ${linked}, which is not in the sitemap.`);
}
if (!sitemap.includes("image:loc")) fail("Sitemap contains no image entries.");
if (new Set(sitemapUrls).size !== sitemapUrls.length) fail("Sitemap contains duplicate URLs.");

const faqQuestionRoutes = new Map();
const h2Routes = new Map();
const altOwners = new Map();
// Headings produced by shared components (price scope, operator data, clinic profiles, pricing tables) repeat by design.
const sharedH2 = new Set(["Twoja bezpłatna wstępna wycena", "Najczęstsze pytania", "Źródła i podstawa informacji", "Powiązane przewodniki", "Co zrobić dalej?", "Przykładowe pozycje w EUR i około PLN", "Najpierw ustal, jakie leczenie może być potrzebne", "Dane operatora serwisu", "Profile kliniki w niezależnych serwisach", "Bezpłatna indywidualna wstępna ocena", "Przykładowe ceny leczenia", "Ceny wybranych elementów leczenia", "Co musi obejmować całkowita wycena?", "Potwierdzona cena całkowita: co jest potrzebne?", "Cennik zabiegów związanych z leczeniem", "Ile wynosi suma wybranych pozycji?"]);
const decode = (text) => text.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").trim();

for (const [route, file] of routeFiles) {
  const html = await readFile(path.join(appDir, file), "utf8");
  if (route !== "/pytania-i-odpowiedzi" && !route.startsWith("/eksperci")) {
    for (const question of matches(html, /<details id="faq-\d+"[^>]*><summary>(.*?)<\/summary>/g).map(decode)) faqQuestionRoutes.set(question, [...(faqQuestionRoutes.get(question) ?? []), route]);
    for (const heading of matches(html, /<h2(?:\s[^>]*)?>(.*?)<\/h2>/g).map(decode)) if (!sharedH2.has(heading) && !heading.startsWith("Krótko:")) h2Routes.set(heading, [...(h2Routes.get(heading) ?? []), route]);
  }
  // Alt text audit: every <img> needs alt (alt="" only for decorative images), 25-125 chars, no "Zdjęcie/Obraz/Grafika" prefix, unique per page and per image.
  const altsOnPage = new Set();
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    const altMatch = tag.match(/\balt="([^"]*)"/);
    const srcMatch = tag.match(/\bsrc="([^"]*)"/)?.[1] ?? "";
    const source = decodeURIComponent(srcMatch.match(/[?&]url=([^&]+)/)?.[1] ?? srcMatch);
    if (!altMatch) { fail(`${route}: <img> without alt attribute (${source}).`); continue; }
    const alt = decode(altMatch[1]);
    if (!alt) continue;
    if ([...alt].length < 25 || [...alt].length > 125) fail(`${route}: alt text is ${[...alt].length} characters (expected 25-125): "${alt}".`);
    if (/^(zdjęcie|obraz|grafika|image|photo|picture)\b/i.test(alt)) fail(`${route}: alt text starts with a redundant word: "${alt}".`);
    if (altsOnPage.has(alt)) fail(`${route}: the same alt text is used twice on one page: "${alt}".`);
    altsOnPage.add(alt);
    const owner = altOwners.get(alt);
    if (owner && owner.source !== source) fail(`${route}: alt text "${alt}" is also used for a different image on ${owner.route}.`);
    if (!owner) altOwners.set(alt, { route, source });
  }
  const titles = matches(html, /<title>([^<]+)<\/title>/g);
  const descriptions = matches(html, /<meta name="description" content="([^"]+)"/g);
  const canonicals = matches(html, /<link rel="canonical" href="([^"]+)"/g);
  const robotsMeta = matches(html, /<meta name="robots" content="([^"]+)"/g).join(",");
  const h1Count = (html.match(/<h1(?:\s|>)/g) ?? []).length;
  const noindex = robotsMeta.includes("noindex");

  if (titles.length !== 1 || !titles[0].trim()) fail(`${route}: expected one non-empty title.`);
  if (titles[0] && [...titles[0]].length > 65) fail(`${route}: title is ${[...titles[0]].length} characters (max 65).`);
  if (route !== "/" && !noindex && !html.includes("BreadcrumbList")) fail(`${route}: missing BreadcrumbList.`);
  // Preserve the operator's exact 166-character description for the team page.
  const descriptionMax = route === "/nasz-zespol" ? 166 : 165;
  if (!noindex && descriptions[0] && ([...descriptions[0]].length < 110 || [...descriptions[0]].length > descriptionMax)) fail(`${route}: meta description is ${[...descriptions[0]].length} characters (expected 110-${descriptionMax}).`);
  const sourcesExempt = ["/przed-i-po"].includes(route); // no verified external source for /przed-i-po
  if (!noindex && !sourcesExempt && !html.includes("Źródła i podstawa informacji")) fail(`${route}: missing visible source list.`);
  if (descriptions.length !== 1 || !descriptions[0].trim()) fail(`${route}: expected one non-empty meta description.`);
  if (canonicals.length !== 1) fail(`${route}: expected exactly one canonical.`);
  if (!noindex) {
    // Every indexable page names its own language and x-default (lib/seo.ts alternatesFor) and keeps og:locale (OG_BASE).
    const canonicalHref = canonicals[0] ?? "";
    const alternates = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => ({ lang: m[1], href: m[2] }));
    const expectedLang = route === "/uk" || route.startsWith("/uk/") ? "pl-GB" : "pl-PL";
    if (!alternates.some((a) => a.lang === expectedLang && a.href === canonicalHref)) fail(`${route}: missing self-referencing hreflang ${expectedLang}.`);
    if (!alternates.some((a) => a.lang === "x-default" && a.href === canonicalHref)) fail(`${route}: missing x-default hreflang.`);
    if (!/<meta property="og:locale" content="pl_PL"/.test(html)) fail(`${route}: missing og:locale pl_PL.`);
    if (descriptions[0]) {
      const owner = descriptionOwners.get(descriptions[0]);
      if (owner) fail(`${route}: meta description duplicates ${owner}.`);
      descriptionOwners.set(descriptions[0], route);
    }
  }
  if (!/<meta property="og:image" content="[^"]+"/.test(html)) fail(`${route}: missing og:image.`);
  if (!/<meta name="twitter:card" content="summary_large_image"/.test(html)) fail(`${route}: twitter:card is not summary_large_image.`);
  if (!/<link rel="icon"/.test(html)) fail(`${route}: missing favicon link.`);
  const answer = html.match(/class="direct-answer"[^>]*>.*?<\/h2><p>(.*?)<\/p>/s);
  if (!noindex && answer) {
    const words = answer[1].replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
    if (words < 12 || words > 60) fail(`${route}: short answer block has ${words} words (expected 12-60).`);
  }
  if (h1Count !== 1) fail(`${route}: expected exactly one h1, found ${h1Count}.`);

  if (canonicals[0]) {
    let canonical;
    try { canonical = new URL(canonicals[0]); } catch { fail(`${route}: canonical is not an absolute URL.`); }
    if (canonical && sitemapOrigin && canonical.origin !== sitemapOrigin) fail(`${route}: canonical host differs from sitemap host.`);
    const owner = canonicalOwners.get(canonicals[0]);
    if (owner) fail(`${route}: canonical duplicates ${owner}.`);
    canonicalOwners.set(canonicals[0], route);
  }

  if (titles[0]) {
    const owner = titleOwners.get(titles[0]);
    if (owner) fail(`${route}: title duplicates ${owner}.`);
    titleOwners.set(titles[0], route);
  }

  if (noindex && sitemapPaths.has(route)) fail(`${route}: noindex URL is present in sitemap.`);
  if (!noindex && !sitemapPaths.has(route)) fail(`${route}: indexable URL is missing from sitemap.`);

  for (const href of matches(html, /href="(\/[^"]*)"/g)) {
    const linkedRoute = normalisePath(href);
    if (/[?&;](lead_source|cta_location|page_path|guide_source)=/.test(href)) fail(`${route}: internal link carries tracking parameters (${href.slice(0, 80)}); pass them via TrackedLink instead.`);
    if (linkedRoute.startsWith("/_next/") || linkedRoute.startsWith("/api/") || ["/icon", "/apple-icon", "/manifest.webmanifest", "/opengraph-image", "/twitter-image"].includes(linkedRoute)) continue;
    if (linkedRoute.startsWith("/images/") && existsSync(path.join(process.cwd(), "public", linkedRoute))) continue;
    // Static route handlers (citation-kit.json, dataset CSV/JSON) are built as <path>.body next to the HTML pages.
    if (existsSync(path.join(appDir, `${linkedRoute}.body`))) continue;
    if (!knownRoutes.has(linkedRoute)) fail(`${route}: broken internal link to ${linkedRoute}.`);
  }

  // Entity graph contract: the full WebSite/Organization/clinic definitions live on a few pages, every other page carries compact @id references.
  {
    const nodes = [];
    for (const block of matches(html, /<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
      try { const data = JSON.parse(block); nodes.push(...(Array.isArray(data["@graph"]) ? data["@graph"] : [data])); } catch { /* reported below */ }
    }
    const typesOf = (node) => [].concat(node["@type"] ?? []);
    const entityId = (kind) => nodes.filter((node) => (kind === "clinic" ? typesOf(node).includes("Dentist") : typesOf(node).includes(kind)) && node["@id"]);
    const seenIds = new Map();
    for (const node of nodes) if (node["@id"]) seenIds.set(node["@id"], (seenIds.get(node["@id"]) ?? 0) + 1);
    const fullPages = new Set(["/", "/kontakt", "/nasi-lekarze"]);
    for (const [kind, definitionKey] of [["WebSite", "inLanguage"], ["Organization", "knowsAbout"], ["clinic", "openingHoursSpecification"]]) {
      const found = entityId(kind);
      if (!found.length) { fail(`${route}: no ${kind} entity node (full definition or @id reference).`); continue; }
      const full = found.some((node) => node[definitionKey] !== undefined);
      if (full && !fullPages.has(route)) fail(`${route}: carries a full ${kind} definition; keep full entity objects on ${[...fullPages].join(", ")} and use an @id reference elsewhere.`);
      if (!full && fullPages.has(route) && !(route === "/nasi-lekarze" && kind !== "clinic")) fail(`${route}: expected the full ${kind} definition on this page.`);
    }
    for (const [id, count] of seenIds) if (count > 1 && /\/#(website|organization)$/.test(id)) fail(`${route}: ${id} is defined ${count} times in one document.`);
  }

  for (const block of matches(html, /<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    try {
      const data = JSON.parse(block);
      if (data.reviewedBy && !html.includes("Treść zweryfikowana pod kątem informacji stomatologicznych")) fail(`${route}: reviewedBy requires visible medical review attribution.`);
      if (data.reviewedBy && !knownRoutes.has(normalisePath(new URL(data.reviewedBy["@id"]).pathname))) fail(`${route}: reviewedBy has no published expert profile.`);
    } catch { fail(`${route}: invalid JSON-LD.`); }
  }
}

for (const [question, routes] of faqQuestionRoutes) if (routes.length > 1) fail(`Duplicate FAQ question "${question}" on ${routes.join(", ")}. Give each question one owner page (docs/seo-intent-map.md).`);
for (const [heading, routes] of h2Routes) if (routes.length > 1) console.warn(`WARNING: H2 "${heading}" appears on ${routes.join(", ")}; check for overlapping intent.`);

const ratingsDate = (await readFile(path.join(process.cwd(), "lib", "clinic-profiles.ts"), "utf8")).match(/RATINGS_CHECKED_ISO_DATE = "(\d{4}-\d{2}-\d{2})"/)?.[1];
if (ratingsDate && (Date.now() - new Date(`${ratingsDate}T00:00:00Z`).getTime()) / 86400000 > 90) console.warn(`WARNING: clinic ratings were last checked on ${ratingsDate}. Re-read Trustpilot and Google, then update RATINGS_CHECKED_ISO_DATE and RATINGS_CHECKED_DATE.`);

const reviewSource = await readFile(path.join(process.cwd(), "lib", "medical-review.ts"), "utf8");
for (const [, reviewDate] of reviewSource.matchAll(/reviewDate: "(\d{4}-\d{2}-\d{2})"/g)) {
  const age = (Date.now() - new Date(`${reviewDate}T00:00:00Z`).getTime()) / 86400000;
  if (age > 180) console.warn(`WARNING: a medical review dated ${reviewDate} is ${Math.round(age)} days old. Ask the reviewer to re-confirm the page.`);
}

const credentialSource = await readFile(path.join(process.cwd(), "lib", "credentials.ts"), "utf8");
for (const [, validUntil] of credentialSource.matchAll(/validUntil: "(\d{4}-\d{2}-\d{2})"/g)) {
  const daysLeft = (new Date(`${validUntil}T00:00:00Z`).getTime() - Date.now()) / 86400000;
  if (daysLeft < 0) fail(`lib/credentials.ts: a credential expired on ${validUntil}. Update it from the official source or remove it.`);
  else if (daysLeft < 60) console.warn(`WARNING: a credential in lib/credentials.ts expires on ${validUntil}.`);
}

const securityTxt = await readFile(path.join(process.cwd(), "public", ".well-known", "security.txt"), "utf8");
const securityExpires = securityTxt.match(/^Expires:\s*(\S+)/m)?.[1];
if (!securityExpires || !/^Contact:\s*\S+/m.test(securityTxt)) fail("public/.well-known/security.txt needs Contact and Expires fields (RFC 9116).");
else {
  const daysLeft = (new Date(securityExpires).getTime() - Date.now()) / 86400000;
  if (!(daysLeft > 0)) fail(`public/.well-known/security.txt expired on ${securityExpires}. Renew the Expires field.`);
  else if (daysLeft < 60) console.warn(`WARNING: security.txt expires on ${securityExpires}; renew it.`);
}

const legalReview = (await readFile(path.join(process.cwd(), "lib", "legal-review.ts"), "utf8")).match(/LEGAL_REVIEW_CONFIRMED_DATE: string \| null = (null|"\d{4}-\d{2}-\d{2}")/)?.[1];
const evidenceSource = await readFile(path.join(process.cwd(), "lib", "evidence.ts"), "utf8");
const patientContent = [];
if (!/verifiedCases: VerifiedCase\[\] = \[\s*\]/.test(evidenceSource)) patientContent.push("verifiedCases in lib/evidence.ts");
for (const file of ["testimonials.ts", "clinic-stats.ts"]) {
  if (await readFile(path.join(process.cwd(), "lib", file), "utf8").then(() => true, () => false)) patientContent.push(`lib/${file}`);
}
if (patientContent.length && (!legalReview || legalReview === "null")) fail(`Patient-derived content is published (${patientContent.join(", ")}) but LEGAL_REVIEW_CONFIRMED_DATE in lib/legal-review.ts is not set. See docs/consent-and-data-handling.md.`);

const pricingSource = await readFile(path.join(process.cwd(), "lib", "pricing.ts"), "utf8");
const gbpDate = pricingSource.match(/EUR_GBP_RATE_TIMESTAMP = "(\d{4}-\d{2}-\d{2})/)?.[1];
if (gbpDate && (Date.now() - new Date(`${gbpDate}T00:00:00Z`).getTime()) / 86400000 > 14) console.warn(`WARNING: the EUR to GBP rate on the /uk price page is from ${gbpDate}. Re-read the rate and update EUR_GBP_RATE and EUR_GBP_RATE_TIMESTAMP in lib/pricing.ts.`);

const financeGate = (await readFile(path.join(process.cwd(), "lib", "finance-gate.ts"), "utf8")).match(/FINANCE_PRODUCT_CONFIRMED_DATE: string \| null = (null|"\d{4}-\d{2}-\d{2}")/)?.[1];
if (!financeGate || financeGate === "null") {
  const promoPatterns = [/0\s?%\s?(APR|RRSO|oprocentowani)/i, /\bod\s+£\s?\d/i, /£\s?\d+\s*(\/|na|per|a)\s*(mies|month)/i, /bez\s+sprawdzania/i, /pre-?approved/i, /gwarantowan/i, /na raty z UK/i, /no credit check/i, /guaranteed (loan|approval)/i, /raty od/i];
  for (const [route, file] of routeFiles) {
    if (route !== "/uk" && !route.startsWith("/uk/")) continue;
    const text = (await readFile(path.join(appDir, file), "utf8")).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    for (const pattern of promoPatterns) if (pattern.test(text)) fail(`${route}: finance-promotion wording (${pattern}) while FINANCE_PRODUCT_CONFIRMED_DATE in lib/finance-gate.ts is not set.`);
  }
  // Operator decision 2026-10-17: a neutral financing page exists. The payment guide says the service is not a lender; the financing page
  // carries the mandatory limits (no approval promised, not financial advice, FCA check) and no amounts or rates (patterns above).
  const paymentRoute = "/uk/jak-zaplacic-za-leczenie-zebow-w-turcji";
  if (routeFiles.has(paymentRoute) && !(await readFile(path.join(appDir, routeFiles.get(paymentRoute)), "utf8")).includes("nie jest pożyczkodawcą")) fail(`${paymentRoute}: must state that the service is not a lender.`);
  const financeRoute = "/uk/finansowanie-leczenia-zebow-w-turcji";
  if (routeFiles.has(financeRoute)) {
    const financeText = (await readFile(path.join(appDir, routeFiles.get(financeRoute)), "utf8")).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    for (const needed of ["nie jest pożyczkodawcą", "nie są pewne", "nie jest poradą finansową", "Financial Services Register", "APR"]) if (!financeText.includes(needed) && !(needed === "nie jest poradą finansową" && financeText.includes("porady finansowej"))) fail(`${financeRoute}: missing required statement "${needed}".`);
  }
}

// A price-count claim ("Cennik 28 zabiegów") must equal the number of items in lib/pricing.ts.
const priceCount = [...pricingSource.slice(pricingSource.indexOf("export const priceItems"), pricingSource.indexOf("const implantIds")).matchAll(/^  \{ id: "/gm)].length;
for (const [route, file] of routeFiles) {
  const html = await readFile(path.join(appDir, file), "utf8");
  for (const [, count] of html.replace(/<!-- -->/g, "").matchAll(/[Cc]ennik[^<>"]{0,30}?\b(\d{2})\s+(?:zabiegów|pozycji)/g)) if (Number(count) !== priceCount) fail(`${route}: states a price list of ${count} items but lib/pricing.ts has ${priceCount}.`);
}

// Every content figure image must be listed in the sitemap entry of its page, and every indexable page needs its own social card.
const figureMap = JSON.parse(await readFile(path.join(process.cwd(), "lib", "page-figures.json"), "utf8"));
const sitemapBlocks = new Map([...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => [normalisePath(new URL(match[1].match(/<loc>([^<]+)<\/loc>/)[1]).pathname), match[1]]));
for (const [slug, figures] of Object.entries(figureMap)) {
  const block = sitemapBlocks.get(`/${slug}`) ?? "";
  for (const figure of figures) if (!block.includes(`<image:loc>${sitemapOrigin}${figure.src}</image:loc>`)) fail(`/${slug}: figure image ${figure.src} is not in its sitemap entry.`);
}
for (const [route, file] of routeFiles) {
  if (!sitemapPaths.has(route) || route === "/") continue;
  const html = await readFile(path.join(appDir, file), "utf8");
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (!ogImage || !ogImage.endsWith(`/og${route}`)) fail(`${route}: og:image is not the page-specific card (/og${route}), got ${ogImage}.`);
}

// The RSS feed must exist and list every standalone guide.
const feed = await readFile(path.join(appDir, "feed.xml.body"), "utf8").catch(() => "");
if (!feed.includes("<rss")) fail("feed.xml is missing or is not RSS.");
for (const route of routeFiles.keys()) if (route.startsWith("/poradniki/") && !feed.includes(`<link>${sitemapOrigin}${route}</link>`)) fail(`feed.xml does not list ${route}.`);
const homeForFeed = await readFile(path.join(appDir, "index.html"), "utf8");
if (!homeForFeed.includes('type="application/rss+xml"')) fail("The RSS alternate link is missing from the page head.");

// Clinic hours and languages must be visible on /kontakt and match the clinic JSON-LD.
const hoursSource = await readFile(path.join(process.cwd(), "lib", "clinic-hours.ts"), "utf8");
if (/opens: "\d{2}:\d{2}"/.test(hoursSource)) {
  const contactHtml = await readFile(path.join(appDir, routeFiles.get("/kontakt")), "utf8");
  const homeHtml = await readFile(path.join(appDir, "index.html"), "utf8");
  if (!contactHtml.includes("Godziny otwarcia kliniki i języki obsługi")) fail("/kontakt: opening hours and languages block is missing while lib/clinic-hours.ts has data.");
  for (const [route, html] of [["/", homeHtml], ["/kontakt", contactHtml]]) if (!html.includes("OpeningHoursSpecification")) fail(`${route}: clinic JSON-LD has no OpeningHoursSpecification while lib/clinic-hours.ts has data.`);
}

if (failures.length) {
  console.error(`SEO contract failed with ${failures.length} issue(s):`);
  for (const issue of failures) console.error(`- ${issue}`);
  process.exit(1);
}

console.log(`SEO contract passed for ${routeFiles.size} prerendered routes (${sitemapPaths.size} indexable).`);
