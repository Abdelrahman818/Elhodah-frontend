# Elhoda storefront SEO implementation

This project-specific route inventory and launch checklist applies the
requirements in [SEO.md](./SEO.md). It describes implemented behavior and
items that still require production access; it does not claim rankings or
indexing.

## Project and search intent

- **Product and conversion:** Egyptian online store for bedding and home
  textiles; primary conversion is a completed product order.
- **Audience and language:** Arabic-speaking shoppers in Egypt. The document
  language is Arabic (`ar`), with Egyptian Arabic metadata locale (`ar_EG`).
- **Search intent:** Homepage targets navigational and broad commercial
  discovery; shop and category pages target commercial investigation; product
  pages target transactional product searches; About, Help, Contact, and Terms
  serve brand, support, and policy intent.
- **Research status:** These themes are an initial mapping from the live
  product experience, not keyword-volume claims. Search-result review, Search
  Console data, and customer-query research remain launch/maintenance work.
- **Business identity:** The contact page and footer publish the supplied
  phone number and email, as well as social profiles. No street address, local
  storefront, customer reviews, or unverified product attributes are asserted
  in metadata or structured data.

## Route inventory

| Route | Purpose | Indexing | Canonical and sitemap | Structured data |
| --- | --- | --- | --- | --- |
| `/` | Store homepage | Index when deployment indexing is enabled | Self-canonical; sitemap | `OnlineStore`, `WebSite` |
| `/about` | Brand and shopping information | Index when enabled | Self-canonical; sitemap | Site identity |
| `/contact` | Contact form and social profiles | Index when enabled | Self-canonical; sitemap | Site identity |
| `/help` | Customer shopping guide | Index when enabled | Self-canonical; sitemap | Site identity |
| `/ourTerms` | Store policies | Index when enabled | Self-canonical; sitemap | Site identity |
| `/shop` | Product discovery | Index only when products are returned | Self-canonical and sitemap when populated | `CollectionPage`, `BreadcrumbList` |
| `/shop/[category]` | Active, non-empty category | Index only when the category is active and contains products | Self-canonical and sitemap when populated | `CollectionPage`, `BreadcrumbList` |
| `/shop/item/[id]` | Public product details | Index when the product exists | Self-canonical; sitemap | `Product`/`Offer`, `BreadcrumbList` |
| `/account/*`, `/auth/*` | Customer sign-in and registration | `noindex,follow` | No canonical or sitemap entry | None |
| `/checkout/*` | Cart and checkout | `noindex,follow` | No canonical or sitemap entry | None |
| `/track/*` | Order tracking | `noindex,follow` | No canonical or sitemap entry | None |
| Unknown product/category paths | Missing catalog resource | Real 404 via `notFound()` | No canonical or sitemap entry | None |

Search terms and filters are client-side shop controls, not indexable landing
pages. Out-of-stock products remain available with visible stock status and
matching `OutOfStock` product data; deleted or missing products return 404.

## Rendering, metadata, and catalog data

- The homepage, shop, category, and product pages fetch public catalog data
  server-side from the API. Product/category cards use normal crawlable links;
  search and pagination remain interactive.
- API responses are revalidated for 60 seconds. API errors are surfaced rather
  than rendered as a successful empty catalog.
- Product titles, descriptions, images, prices, and stock status come from the
  product record. Structured offer price uses `salePrice ?? price`, matching
  the visible product price and checkout convention.
- The shared home/social image is a 719x659 JPEG of about 105 KB. Its transfer
  size is already modest, but its resolution is low for a full-width desktop
  hero and its near-square aspect ratio is not ideal for large social cards.
  Use a higher-resolution source and a dedicated 1200x630 social image when
  those source assets are available; do not upscale this file and claim added
  detail.
- Category routes use the existing category name as their URL segment.
  Product routes use the existing database identifier. These are retained for
  compatibility; introducing immutable slugs would require an API/data
  migration and redirects before changing public URLs.
- The API does not include category `updatedAt` in its public category
  response. Category sitemap `lastModified` therefore uses the most recent
  product update in that category when available; static pages have no
  fabricated `lastModified`.
- Canonical origin is configured once with `NEXT_PUBLIC_SITE_URL`. An
  indexable production deployment requires an HTTPS origin with no path,
  query, or fragment. Set `SEO_INDEXING_ENABLED=false` for non-production
  deployments; Vercel Preview is `noindex` by default. An explicit `true`
  enables indexing and requires a valid canonical origin.
- `NEXT_PUBLIC_API_URL` must point to the publicly reachable production API.
  Production catalog routes reject a localhost API origin.

## Sitemap and structured-data policy

- `/robots.txt` allows crawling and advertises `/sitemap.xml` only when
  indexing is enabled and a canonical origin is configured.
- The dynamic sitemap contains the static public routes above, public product
  records, and active categories that have products. Private routes, empty or
  inactive categories, and missing records are excluded.
- The current implementation supports one sitemap and fails explicitly above
  50,000 URLs. The deployed catalog size has not been measured; implement a
  sitemap index before reaching that limit.
- Site identity uses `OnlineStore` and `WebSite`; product and collection
  markup reflects visible database-backed content. No ratings, reviews,
  identifiers, or claims are invented.
- Arabic product/category URL segments are percent-encoded. Any future URL
  changes must include permanent redirects and corresponding canonical,
  internal-link, and sitemap updates.

## Release and ongoing checks

- [x] Centralized site identity, metadata, canonical, robots, and indexing
  policy.
- [x] Server-rendered database-backed catalog routes with 404 handling.
- [x] Public route inventory and conditional dynamic sitemap.
- [x] Product, collection, breadcrumb, and site identity structured data.
- [x] Automated helper tests for metadata, indexing, schema, URL safety, and
  sitemap eligibility.
- [ ] Set the real canonical HTTPS storefront origin and public HTTPS API URL
  in the production environment.
- [ ] Confirm canonical host, HTTPS certificate, and apex/`www` redirects at
  the hosting/CDN layer; application metadata cannot enforce those redirects.
- [ ] Validate deployed route status, rendered HTML metadata, robots, sitemap,
  internal links, and missing-resource responses against the live API.
- [ ] Validate eligible structured data with Google's Rich Results Test.
- [ ] Verify Search Console ownership and submit the production sitemap.
- [ ] Run Lighthouse/PageSpeed checks on production pages and review real-user
  Core Web Vitals when field data becomes available.
- [ ] Confirm production catalog URL volume; add sitemap splitting if needed.
- [ ] Review the initial search-intent map against actual search queries and
  customer language after launch.

Production domain ownership, live API access, Search Console, and real-user
performance data are not available in this repository environment, so the
deployment checks above remain explicit launch tasks.
