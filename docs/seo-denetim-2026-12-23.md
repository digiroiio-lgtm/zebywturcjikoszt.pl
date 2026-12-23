# SEO / AEO / GEO denetimi — 23.12.2026

Kapsam: sitemap'teki 45 indekslenebilir sayfa (derlenmiş HTML üzerinden), `scripts/validate-seo.mjs` ve bağımsız bir denetim betiği.

## Sonuç

| Alan | Durum | Not |
|---|---|---|
| Title | ✅ | Hepsi tekil, ≤65 karakter; tek merkez: `lib/site.ts` / `lib/guides.ts` / `lib/uk.ts` → `buildMetadata` |
| Meta description | ✅ | 110–165 karakter; **yeni:** tekrar eden açıklama testi |
| H1–H6 | ✅ | Her sayfada tek H1, atlanan başlık seviyesi yok, boş başlık yok |
| Canonical | ✅ | Mutlak, kendine işaret ediyor, tekil |
| Hreflang | 🔧 düzeltildi | Tüm sayfalara `x-default` eklendi (pl-PL / UK sayfalarında pl-GB + x-default). Merkez: `alternatesFor()` |
| Open Graph | 🔧 düzeltildi | 7 sayfada `og:locale` eksikti (dane-kliniki, cennik, eksperci ×3, nasi-lekarze, nasz-zespol, poradniki, pytania-i-odpowiedzi). Merkez: `OG_BASE` |
| Twitter Cards | ✅ | `summary_large_image`, sayfaya özel görsel |
| JSON-LD | ✅ | Geçerli; varlık (@id) kuralları, MedicalWebPage, FAQPage, ItemList mevcut testlerle korunuyor |
| Breadcrumbs | ✅ | Ana sayfa dışındaki tüm sayfalarda BreadcrumbList + görünür yol |
| FAQ | ✅ | Şemadaki soru sayısı görünür sorularla uyumlu; soru başına tek sahip sayfa kuralı mevcut |
| İç linkler | ✅ | Kırık link yok; her sayfaya ≥3 iç link geliyor; takip parametreli link yok |
| XML Sitemap | ✅ | 45 URL, görsel girişleri, sayfa bazlı lastmod |
| Robots.txt | ✅ | `/api/` hariç açık; arama ve AI botları için açık kurallar |
| İndekslenebilirlik | ✅ | 45/45 `index, follow, max-image-preview:large`; noindex sayfa sitemap'te değil |
| Core Web Vitals | ✅ | Sistem fontları; içerik sayfalarında LCP başlık metni; ana sayfada LCP görseli preload; tüm `<img>` boyutlu ve lazy |
| Duplicate content | ✅ | Ortak bloklar (form, operatör notu) çıkarıldığında yüksek örtüşme yok. /pytania-i-odpowiedzi kasıtlı SSS merkezi (cevaplar kaynak sayfaya `citation` ile bağlı) |
| Thin content | ✅ | En kısa sayfa /wlasciciel-serwisu (334 kelime) — yasal sahip sayfası, sıralama hedefi değil |
| AEO | ✅ | Her içerik sayfasında 12–60 kelimelik "Krótka odpowiedź", FAQPage, kaynak listesi |
| GEO | ✅ | llms.txt, llms-full.txt, sayfa bazlı Markdown, citation-kit.json, content-provenance.json; AI botlarına açık |

## Çok dillilik notu

Site tek dilli (Lehçe). İngiltere'deki Polonyalılara yönelik sayfalar `pl-GB`, diğerleri `pl-PL`. Başka dilde sayfa olmadığı için karşılıklı hreflang yok; yeni dil eklenirse `alternatesFor()` tek noktadan genişletilir.

## Kalıcı korumalar (validate-seo.mjs'e eklendi)

- Kendine işaret eden dil hreflang'i ve `x-default` zorunlu
- `og:locale` = `pl_PL` zorunlu
- Tekrar eden meta description yasak
