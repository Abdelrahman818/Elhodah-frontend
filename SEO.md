# SEO.md --- Central SEO Implementation Standard

> **Purpose:** The reusable, project-agnostic SEO standard for every
> current and future web project. It defines the discovery,
> architecture, implementation, testing, launch, and maintenance
> process.
>
> **Core rule:** SEO is part of product architecture from the
> beginning---not a last-minute collection of meta tags.
>
> **Important:** Search engines decide how pages appear. This standard
> improves crawlability, indexability, understanding, and eligibility
> for search features; it does not guarantee rankings, indexing, rich
> results, or Google Sitelinks.

## 1. How to use this document

Every project using this standard MUST:

1.  Read this file before implementing routing, page templates, content
    models, or deployment.
2.  Create a project-specific SEO checklist based on the actual product,
    audience, content, business model, and stack.
3.  Classify routes as indexable, non-indexable, canonicalized, or
    private.
4.  Implement applicable requirements in this document.
5.  Test SEO behavior in automated tests and the deployed environment.
6.  Record exceptions and reasons; do not silently skip requirements.
7.  Revisit SEO whenever routes, content models, rendering,
    authentication, domains, or navigation change.

This is the central standard. Project-specific decisions belong in the
project's implementation plan or SEO configuration, not in duplicated
copies of this document.

### Requirement levels

-   **MUST:** Required unless documented project-specific reasons make
    it inapplicable.
-   **SHOULD:** Strong recommendation; deviations need a reason.
-   **CONSIDER:** Apply when relevant to the project or content type.

### Project discovery checklist

Record before implementation:

-   Product/site purpose and primary conversion.
-   Target countries, languages, and audiences.
-   Search intent and topic/keyword themes.
-   Page types and route patterns.
-   Pages intended for indexing.
-   Pages that must not be indexed.
-   Canonical domain and URL format.
-   Rendering approach (SSR, SSG, ISR, CSR, static HTML, or hybrid).
-   CMS/database content source and publishing workflow.
-   Sitemap strategy and expected URL volume.
-   Structured data types that genuinely apply.
-   Analytics and consent/privacy requirements.
-   Search Console/webmaster-tool ownership.
-   SEO owner and review frequency.

## 2. SEO foundations

-   **Crawling:** A search engine discovers and fetches a URL.
-   **Indexing:** A search engine processes a page and may store it in
    its index.
-   **Ranking:** A search engine chooses and orders results for a query.
-   **Search intent:** What the searcher is trying to accomplish.
-   **Canonical URL:** The preferred URL for duplicate or substantially
    equivalent pages.
-   **Robots.txt:** Crawl instructions for compliant crawlers; not a
    reliable privacy or de-indexing mechanism.
-   **Meta robots:** Page-level indexing/following directives.
-   **Sitemap:** A discovery hint listing canonical URLs intended for
    search engines.
-   **Structured data:** Machine-readable information describing page
    entities and content.
-   **Core Web Vitals:** User-experience metrics for loading,
    interactivity, and visual stability.

Never promise a particular ranking, indexing date, traffic result,
Sitelink, featured snippet, or rich result.

## 3. Search research and site architecture

### 3.1 Search-demand research

For each important page type:

1.  Identify the audience and the problem the page solves.
2.  Identify likely intent: informational, navigational, commercial
    investigation, transactional, or local.
3.  Research the terminology real users use.
4.  Group related queries into topics and map each topic to the most
    appropriate page.
5.  Review search results to understand expected intent and content
    format.
6.  Identify the useful information gap the project can fill.
7.  Avoid multiple pages targeting the same intent without a clear
    distinction.

Use keyword tools and search-result research as evidence---not as a
reason to write unnatural copy or repeat keywords.

### 3.2 Site structure

-   Organize pages into clear categories and subcategories.
-   Keep important pages reachable through normal HTML links.
-   Use descriptive navigation labels.
-   Use breadcrumbs where they help users understand hierarchy.
-   Link related content contextually.
-   Avoid orphan pages.
-   Avoid unnecessarily deep or confusing URL structures.
-   Make navigation usable on mobile and with a keyboard.

Example only:

``` text
/
├── about/
├── services/
│   ├── service-a/
│   └── service-b/
├── products/
│   ├── category-a/
│   └── product-a/
├── resources/
│   └── useful-guide/
├── contact/
└── legal/
```

### 3.3 Route inventory

Maintain a route inventory:

  ----------------------------------------------------------------------------------------------
  Route / pattern      Purpose                  Index? Canonical         Sitemap? Structured
                                                       rule                       data
  -------------------- ---------------- -------------- ----------- -------------- --------------
  `/`                  Homepage                    Yes Self                   Yes Organization /
                                                                                  WebSite when
                                                                                  applicable

  `/about`             About                   Usually Self                   Yes Only when
                                                                                  appropriate

  `/products/[slug]`   Product                 Usually Self        Yes, if public 

  `/search`            Internal search      Usually no Project                 No Usually none
                                                       decision                   

  `/account/*`         Private account              No Usually                 No None
                                                       none                       

  `/checkout/*`        Transaction flow             No Usually                 No None
                                                       none                       

  `/admin/*`           Administration               No Usually                 No None
                                                       none                       
  ----------------------------------------------------------------------------------------------

This is an example, not a universal route policy.

### 3.4 URL rules

-   Use stable, readable, descriptive URLs.
-   Prefer lowercase paths and hyphens between words.
-   Avoid unnecessary parameters, session IDs, and opaque identifiers in
    public URLs.
-   Choose one canonical host: apex or `www`.
-   Choose one trailing-slash policy and apply it consistently.
-   Use HTTPS everywhere.
-   Redirect alternate host/protocol/path variants to the chosen
    canonical URL.
-   Do not change established URLs without a migration and redirect
    plan.
-   Keep slugs stable; do not change them just to insert extra keywords.

## 4. Technical SEO

### 4.1 Crawlability and indexability

For every public route, verify:

-   Correct HTTP status.
-   Important content is available in rendered HTML or reliably rendered
    content.
-   Page is reachable through crawlable links.
-   Not accidentally blocked by robots.txt.
-   No unintended `noindex` directive.
-   Not behind authentication unless intentionally private.
-   Correct canonical URL.
-   Internal links do not point to redirect chains or broken URLs.

Use status codes correctly:

-   `200`: Successful page.
-   `301` / `308`: Permanent redirect.
-   `302` / `307`: Temporary redirect.
-   `404`: Resource does not exist.
-   `410`: Resource intentionally and permanently removed, where
    appropriate.
-   `401` / `403`: Authentication or authorization required.
-   `5xx`: Server failure; investigate promptly.

Do not return `200` for missing pages (soft 404). Do not redirect every
missing URL to the homepage.

### 4.2 Robots.txt

Provide a valid `/robots.txt` at the root.

Example only; adapt it:

``` text
User-agent: *
Allow: /

Sitemap: https://www.example.com/sitemap.xml
```

Rules:

-   Do not block assets required to render pages.
-   Do not use robots.txt as privacy/security.
-   A disallowed URL can still appear in search results.
-   If a page must be excluded from indexing, allow crawling when
    necessary so the crawler can see its `noindex`.
-   Use the canonical host in sitemap declarations.
-   Test the deployed file.

### 4.3 Meta robots and private routes

-   Use `index,follow` (or omit the directive where default behavior is
    suitable) for pages intended for indexing.
-   Use `noindex` for pages that should not appear in search.
-   Do not block a page in robots.txt if crawlers need to see its
    `noindex`.
-   Keep admin, account, checkout, internal search, staging, and preview
    environments out of the index as appropriate.
-   Protect private information with authentication and authorization.
    `noindex` is not access control.
-   Ensure production pages do not inherit accidental `noindex` from
    development configuration.

### 4.4 Canonical URLs

Every indexable page MUST have a correct canonical URL.

-   Prefer absolute HTTPS canonical URLs.
-   Use the final preferred host and path.
-   Canonicalize duplicate or near-duplicate variants to the preferred
    URL.
-   Use self-referencing canonicals for unique indexable pages.
-   Do not canonicalize unrelated pages to the homepage.
-   Ensure canonicals agree with internal links, sitemap entries, and
    redirects.
-   Avoid canonicals pointing to redirects, errors, blocked URLs, or
    non-indexable pages.
-   Canonical tags are hints; search engines may select another
    canonical.

### 4.5 Redirects and URL migrations

When a URL changes:

1.  Identify the old URL and its best equivalent destination.
2.  Add a permanent server-side redirect (301 or 308).
3.  Update internal links.
4.  Update canonical tags and sitemap entries.
5.  Remove redirect chains and loops.
6.  Keep redirects for a reasonable period.
7.  Test old and new URLs in production.

Do not redirect unrelated deleted pages to arbitrary pages.

### 4.6 HTTP status and rendering

-   Render important public content so search engines and users can
    reliably access it.
-   Prefer SSR, SSG, or ISR for content-heavy pages where suitable.
-   CSR can be indexed in some circumstances, but test it rather than
    assuming.
-   Return meaningful server status codes for missing and unavailable
    pages.
-   Do not render a generic success page with `200` for every route.
-   Ensure metadata and canonicals are available in the rendered
    document.
-   Do not require a click or interaction to reveal essential content.

### 4.7 XML sitemap

Generate `/sitemap.xml` or a sitemap index for large sites.

Include only URLs that are canonical, public, intended for indexing,
successful (normally 200), and not redirected, blocked, or `noindex`.

Exclude private routes, admin, login, checkout, account pages, internal
search results, duplicate variants, redirects, errors, and unpublished
content.

Rules:

-   Use absolute canonical HTTPS URLs.
-   Include accurate `lastmod` values when meaningful.
-   Do not update `lastmod` on every request or deploy if content did
    not materially change.
-   Split large sitemaps according to search engine limits; use a
    sitemap index when needed.
-   Update the sitemap when content is published, materially updated,
    unpublished, or deleted.
-   Submit it in Search Console and relevant webmaster tools.
-   Sitemap submission is a discovery hint, not an indexing guarantee.

### 4.8 International and multilingual SEO

For multilingual/multi-country sites:

-   Choose a stable locale URL strategy, e.g. `/en/` and `/ar/`.
-   Use `hreflang` for genuinely equivalent language/region versions.
-   Provide reciprocal, valid annotations and a self-reference where
    appropriate.
-   Use correct language and region codes.
-   Set the document `lang` correctly.
-   Do not use IP-only redirects that prevent access to other language
    versions.
-   Provide visible language switching.
-   Do not mark unrelated pages as language alternatives.
-   Use `x-default` when a suitable default/language-selection page
    exists.

### 4.9 Pagination, filters, and faceted navigation

-   Make important category pages discoverable through crawlable links.
-   Give paginated pages stable URLs.
-   Do not assume Google uses `rel=next` / `rel=prev`.
-   Avoid unlimited crawlable filter/sort combinations.
-   Decide which filtered landing pages have unique search value and
    should be indexable.
-   Canonicalize or noindex low-value duplicate/filter variants
    according to a documented strategy.
-   Keep internal search result pages out of the index by default.
-   Do not use robots.txt as a substitute for a considered indexing
    strategy.

### 4.10 Broken links and errors

-   No important navigation link should lead to a 404 or 5xx.
-   Custom 404 pages must return a real 404 status.
-   Monitor server and crawl errors.
-   Fix internal broken links.
-   Avoid redirect loops/chains.
-   Provide useful recovery paths for deleted products, articles, or
    services.

## 5. On-page SEO and content quality

### 5.1 Helpful content and search intent

Every indexable page must have a clear purpose and useful, original
information.

-   Answer the visitor's likely question or task.
-   Put the main answer and essential context where users can find them.
-   Include relevant details, examples, specifications, limitations, and
    next steps.
-   Demonstrate first-hand experience or expertise where relevant.
-   Keep content accurate and updated.
-   Attribute sources and claims appropriately.
-   Avoid thin, duplicated, doorway, or automatically generated pages
    with no user value.
-   Do not publish pages solely for keyword variations.
-   Do not copy competitor content.
-   Do not invent reviews, testimonials, credentials, statistics,
    product claims, or author expertise.

AI-assisted content is not inherently disallowed, but it must be
reviewed for accuracy, originality, usefulness, and user value. Scaled
content produced primarily to manipulate rankings is a risk.

### 5.2 Title tags

Each indexable page SHOULD have a unique, descriptive title.

-   Describe the actual page.
-   Put the distinguishing topic near the beginning when natural.
-   Include the brand where useful.
-   Avoid keyword stuffing and repetitive templates.
-   Avoid vague, misleading, or duplicated titles.
-   Keep titles concise and clear; search engines may rewrite or
    truncate them.

``` html
<title>Modern Cotton Bedsheets | Brand Name</title>
```

### 5.3 Meta descriptions

Provide a unique, useful description for important indexable pages.

-   Summarize the page accurately.
-   Explain its value to the searcher.
-   Use natural language and a relevant call to action when appropriate.
-   Avoid keyword lists and duplicated boilerplate.
-   Search engines may generate their own snippets.

``` html
<meta name="description" content="Explore soft, everyday cotton bedsheets in a range of sizes and designs. Discover the collection and find the right fit." />
```

### 5.4 Headings and page structure

-   Use one clear primary page heading (`h1`) in main content as a good
    structural convention.
-   Organize sections with descriptive `h2` and `h3` headings.
-   Preserve logical heading order.
-   Do not choose heading tags only for visual size.
-   Make headings meaningful out of context.
-   Avoid repeating identical headings without purpose.

### 5.5 Images

-   Use relevant, high-quality images.
-   Use descriptive filenames where practical.
-   Write useful `alt` text for informative images.
-   Use empty `alt=""` for purely decorative images.
-   Do not stuff keywords into alt text.
-   Serve appropriately sized images and modern formats where supported.
-   Use responsive image techniques (`srcset`, `sizes`, framework image
    components).
-   Set dimensions/aspect ratios to reduce layout shift.
-   Lazy-load below-the-fold images.
-   Do not lazy-load the primary above-the-fold/LCP image by default.
-   Use captions when useful.
-   Ensure important image content is discoverable.

### 5.6 Links and anchor text

-   Use real anchor elements for navigation.
-   Use descriptive anchor text.
-   Link related pages naturally.
-   Avoid excessive exact-match keyword anchors.
-   Use `rel="sponsored"` for paid placements where applicable.
-   Use `rel="ugc"` for user-generated links where appropriate.
-   Use `rel="nofollow"` only when appropriate; it is not a general SEO
    fix.
-   Use safe link attributes when opening new tabs.

### 5.7 Content freshness and ownership

-   Assign ownership for important content.
-   Review time-sensitive information periodically.
-   Update `lastmod` only for meaningful changes.
-   Consolidate or remove obsolete content when it no longer serves
    users.
-   Preserve useful URLs and redirect when content moves.
-   Add author/reviewer information when it genuinely helps
    accountability and trust.

## 6. Structured data (Schema.org)

Structured data helps search engines understand page content. It does
not guarantee a rich result or ranking improvement.

Rules:

-   Prefer JSON-LD unless there is a strong reason otherwise.
-   Use only types/properties that accurately describe visible page
    content.
-   Never fabricate ratings, reviews, prices, availability, authors,
    dates, addresses, or credentials.
-   Do not mark up hidden content as though users can see it.
-   Keep data consistent with the page and other sources.
-   Use stable `@id` values where appropriate.
-   Validate syntax and test eligibility with Google's Rich Results Test
    when relevant.
-   Check current Schema.org vocabulary and search feature requirements.

Common types to consider only when applicable:

-   `Organization` --- company identity.
-   `WebSite` --- website identity.
-   `WebPage` --- page identity and relationships.
-   `BreadcrumbList` --- visible breadcrumb hierarchy.
-   `Product` and `Offer` --- genuine product and offer details.
-   `Article`, `BlogPosting`, `NewsArticle` --- editorial content that
    fits.
-   `Person` --- genuine person/author identity.
-   `LocalBusiness` or subtype --- real local business information.
-   `Event` --- real events.
-   `VideoObject` --- video content with required details.
-   `SoftwareApplication` --- qualifying software application pages.
-   `JobPosting` --- real, currently available job listings.

Do not add every schema type to every page.

### Product structured data

Where applicable, ensure product pages provide consistent visible and
structured information:

-   Product name and image.
-   Description.
-   Brand, when known.
-   SKU/GTIN/MPN, when genuine and available.
-   Offer price and currency.
-   Availability and condition, where applicable.
-   Accurate shipping and return information where supported.
-   Genuine reviews/ratings only when policy and eligibility
    requirements are met.

Keep structured data synchronized with product and checkout data. Never
expose private inventory, customer, or internal business data.

### Reviews and ratings

-   Never create fake reviews or ratings.
-   Mark up only reviews visible on the page and about the marked-up
    item.
-   Follow current rules for self-serving reviews and review snippets.
-   Keep review counts and ratings accurate.

## 7. E-commerce SEO

Apply to online stores and marketplaces.

### Product pages

-   Give each indexable product a stable, descriptive URL.
-   Use unique titles, descriptions, images, and product copy.
-   Show price, currency, availability, variants, delivery, and return
    details clearly.
-   Define variant URL/canonical behavior deliberately.
-   Have a policy for unavailable products: keep available with clear
    status, redirect to a genuine replacement, or return 404/410 when
    permanently removed.
-   Avoid indexable duplicates for tracking/session parameters.
-   Keep Product structured data accurate.
-   Make products discoverable through category pages and internal
    links.

### Category pages

-   Provide useful introductions when they help users.
-   Use meaningful category names and headings.
-   Link products through crawlable anchors.
-   Prevent pagination/filtering from creating uncontrolled duplicates.
-   Do not create empty or near-empty SEO-only categories.

### Cart, checkout, and customer areas

Usually exclude cart, checkout, payment callbacks, account/profile
pages, private order tracking, internal customer search, and
supplier/admin dashboards from indexing.

Use authentication and authorization for private data. `noindex` is not
security.

### Merchant feeds

Where appropriate, consider Google Merchant Center and other shopping
feeds. Keep product identifiers, titles, prices, availability, shipping,
and landing pages consistent. Review current platform policies.

## 8. Local SEO

For businesses serving physical locations or defined service areas:

-   Keep business name, address, phone, hours, and service area
    accurate.
-   Maintain a legitimate Google Business Profile when eligible.
-   Keep details consistent across the site and trusted directories.
-   Create location pages only for real locations or meaningful service
    areas.
-   Avoid doorway pages that differ only by city name.
-   Add an appropriate `LocalBusiness` subtype when accurate.
-   Provide useful location, contact, parking, service, and
    accessibility details.
-   Make contact information easy to find.
-   Encourage genuine reviews without incentives or manipulation.
-   Never fabricate an address or storefront.

## 9. Performance and Core Web Vitals

Use current published thresholds and field data. Commonly used "good"
targets:

-   **LCP:** 2.5 seconds or less.
-   **INP:** 200 milliseconds or less.
-   **CLS:** 0.1 or less.

Evaluate the 75th percentile of real-user visits, segmented by
mobile/desktop where available. Thresholds can change; verify current
documentation.

Implementation practices:

-   Minimize unnecessary JavaScript and third-party scripts.
-   Split code by route and load noncritical code only when needed.
-   Optimize fonts and avoid excessive variants.
-   Use responsive, compressed images and modern formats.
-   Set media dimensions to reserve space.
-   Avoid layout shifts from banners, ads, images, and injected content.
-   Optimize server response time, caching, and database queries.
-   Use CDN/edge caching where appropriate.
-   Preload only genuinely critical assets.
-   Do not lazy-load above-the-fold content.
-   Reduce long main-thread tasks and expensive client rendering.
-   Keep animations smooth and respect `prefers-reduced-motion`.
-   Test on realistic mobile devices and networks.

Use Lighthouse/PageSpeed Insights for diagnostics and real-user field
data (such as CrUX where available) to understand actual experience. A
Lighthouse score is not a ranking guarantee.

## 10. Accessibility and mobile usability

-   Use semantic HTML.
-   Ensure navigation and controls work with a keyboard.
-   Provide visible focus states.
-   Label form controls.
-   Use meaningful button and link names.
-   Provide appropriate image alt text.
-   Maintain readable contrast and scalable text.
-   Avoid horizontal overflow on common screens.
-   Make mobile navigation accessible.
-   Do not rely on color alone.
-   Respect reduced-motion preferences.
-   Make error messages understandable and associated with fields.

Accessibility is essential for users; do not treat it as a
keyword-ranking trick.

## 11. Security, trust, and reliability

-   Enforce HTTPS and renew certificates.
-   Use one canonical domain and redirect alternate variants.
-   Keep staging, preview, and development environments out of search
    indexes.
-   Never expose secrets, private API responses, customer data, or
    internal routes in public HTML or structured data.
-   Use secure authentication and authorization.
-   Maintain dependencies and server infrastructure.
-   Prevent injected spam links and compromised content.
-   Publish accurate contact, company, privacy, terms, refund, and
    shipping information where relevant.
-   Make claims, credentials, testimonials, and policies verifiable.
-   Provide appropriate ownership and contact information.

## 12. Analytics and search monitoring

### Google Search Console

1.  Create a Domain property when possible.
2.  Verify ownership using DNS TXT or another supported method.
3.  Confirm the canonical domain and correct property.
4.  Submit the XML sitemap.
5.  Inspect the homepage and important page templates.
6.  Review indexing, sitemap, HTTPS, Core Web Vitals, manual-action, and
    security reports.
7.  Monitor query, page, country, device, click, impression, and
    position trends.
8.  Investigate unexpected drops and indexing changes.

Do not repeatedly request indexing instead of fixing technical problems.
URL Inspection is diagnostic/submission tooling, not a guarantee.

### Analytics

Use privacy-compliant analytics appropriate to the project and
applicable law.

Measure outcomes such as organic landing sessions, leads,
purchases/revenue, product/category engagement, signups, qualified
conversions, and landing-page performance.

Configure consent and retention appropriately. Do not send personally
identifiable or sensitive information to analytics tools.

### Monitoring cadence

-   **Every deployment:** Check critical routes, metadata, robots,
    sitemap, canonicals, redirects, and errors.
-   **Weekly during launch/major changes:** Review indexing and
    important queries/pages.
-   **Monthly:** Review organic performance, conversions, broken links,
    sitemap freshness, content quality, and Core Web Vitals.
-   **Quarterly:** Review architecture, outdated content, redirects,
    structured data, competitors, and search intent.
-   **Immediately:** Investigate security warnings, manual actions,
    sudden deindexing, widespread 5xx responses, or domain/certificate
    failures.

## 13. Framework implementation guidance

Use the framework's official metadata and routing capabilities. Do not
introduce a second conflicting SEO system.

### 13.1 Next.js App Router

Recommended:

-   Use Metadata API (`metadata` / `generateMetadata`) for titles,
    descriptions, canonical URLs, robots, Open Graph, and social
    metadata.
-   Set `metadataBase` to the production canonical origin.
-   Generate dynamic metadata from the actual page entity.
-   Use `app/robots.ts` for robots rules.
-   Use `app/sitemap.ts` or a sitemap index strategy.
-   Use framework-supported permanent redirects.
-   Use `notFound()` for genuinely missing resources.
-   Use responsive image practices and Next.js Image where appropriate.
-   Do not leak private data through metadata.
-   Test rendered HTML, not just component source.

Example:

``` ts
import type { Metadata } from "next";

const siteUrl = "https://www.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Brand Name",
    template: "%s | Brand Name",
  },
  description: "A clear description of the website.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Brand Name",
    title: "Brand Name",
    description: "A clear description of the website.",
    images: ["/og-image.jpg"],
  },
};
```

Example `app/robots.ts`:

``` ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/account/", "/checkout/"],
    },
    sitemap: "https://www.example.com/sitemap.xml",
  };
}
```

Only disallow routes when intentional. Disallowing a URL can prevent
crawlers from seeing its `noindex`. Protect private routes with
authentication regardless.

Example `app/sitemap.ts`:

``` ts
import type { MetadataRoute } from "next";

const siteUrl = "https://www.example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/about", "/contact"];

  return staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
  }));
}
```

For dynamic routes, fetch published, public, canonical records from the
database/CMS. Exclude drafts, private records, duplicates, and deleted
content. Add pagination/sitemap index handling for large sites. Add
`lastModified` only when a reliable update date exists.

### 13.2 Next.js Pages Router

-   Use `next/head` or the current supported metadata mechanism.
-   Create robots and sitemap output through static files or route/API
    handlers.
-   Generate metadata per page.
-   Ensure SSR/SSG pages emit intended metadata and content.
-   Test deployed HTML and status codes.

### 13.3 React SPA / Vite

-   Use routing with stable URLs.
-   Use a maintained metadata library if needed, but ensure metadata is
    present in HTML search engines receive.
-   Consider prerendering or SSR for public, search-critical routes.
-   Do not assume client-side title changes alone solve discoverability.
-   Configure server fallback carefully; unknown routes should not all
    return a successful homepage.
-   Generate robots and sitemap at build time or through a server
    endpoint.
-   Verify rendered HTML and live behavior.

### 13.4 Other frameworks

-   Use official metadata/head mechanisms.
-   Generate sitemap and robots at build time or through controlled
    endpoints.
-   Set canonical URLs per page.
-   Ensure correct HTTP status codes.
-   Render or prerender critical public content where suitable.
-   Centralize metadata generation while keeping values page-specific.
-   Follow current official framework documentation.

## 14. SEO component and data architecture

Avoid hardcoding metadata separately in unrelated components.

Suggested conceptual structure (adapt to repository conventions):

``` text
src/
├── seo/
│   ├── config
│   ├── metadata
│   ├── canonical
│   ├── robots
│   ├── sitemap
│   ├── structured-data
│   └── validation
├── content/
├── routes/
└── ...
```

### Central site configuration

Store validated project-level values in one place:

-   Canonical site origin.
-   Brand/site name.
-   Default title and description.
-   Default social-sharing image.
-   Default locale and supported locales.
-   Sitemap location.
-   Official social profile URLs, when applicable.
-   Public business identity/contact details, when applicable.

Do not duplicate or hardcode the production domain throughout the
codebase.

### Page-level SEO data

Support appropriate fields for public content entities:

-   `title`
-   `description`
-   `slug`
-   `canonicalUrl` (only when a custom canonical is genuinely needed)
-   `robots` or indexability state
-   `ogImage`
-   `publishedAt`
-   `updatedAt`
-   `locale`
-   `alternateLocales`
-   Structured-data source fields relevant to that content type

Validate these fields. Escape untrusted content. Never accept arbitrary
canonical URLs or structured data from untrusted input.

### Metadata fallback hierarchy

1.  Page-specific metadata.
2.  Content-type defaults.
3.  Site-wide defaults.

Fallbacks must not cause unrelated pages to share misleading titles,
descriptions, canonicals, or social images.

## 15. Testing and quality gates

SEO is part of application quality. Every new feature, page, route,
content type, or routing change MUST trigger an SEO impact review.

### 15.1 Automated checks

Add tests appropriate to the stack. At minimum, test:

-   Important indexable routes return expected status.
-   Indexable routes have unique, non-empty titles.
-   Important indexable routes have useful descriptions.
-   Canonicals use expected origin and path.
-   Private routes are not indexable.
-   No unintended `noindex` is applied to public pages.
-   Sitemap includes eligible canonical public URLs only.
-   Sitemap excludes private, redirected, duplicate, and noindex routes.
-   Robots file is valid and does not accidentally block required
    pages/assets.
-   Structured data is valid JSON and matches page content.
-   Alternate-language annotations are reciprocal and valid when
    applicable.
-   Redirects reach correct destinations without loops.
-   404 routes return a genuine 404.
-   Critical internal links are not broken.
-   Production metadata contains no placeholders.

### 15.2 Manual validation

Before launch and after major changes:

-   Inspect page source and rendered HTML.
-   Test important URLs with Search Console URL Inspection.
-   Validate robots.txt and sitemap.
-   Run Rich Results Test for applicable structured data.
-   Run Lighthouse or PageSpeed Insights.
-   Check mobile layout and interaction.
-   Crawl the production site with an SEO crawler when warranted.
-   Review browser console, server logs, and network errors.

### 15.3 Test environments

-   Use test domains or controlled fixtures; do not index staging
    content.
-   Do not make tests depend on live search engine indexing.
-   Mock external APIs where appropriate.
-   Test production-like metadata configuration.
-   Keep secrets out of test output.
-   Add regression tests when SEO bugs are fixed.

### 15.4 Release gate

A project MUST NOT be considered SEO-ready until:

-   Canonical domain is confirmed.
-   HTTPS works without certificate errors.
-   Important public pages return correct statuses.
-   Titles, descriptions, and canonicals are correct.
-   Robots and sitemap are deployed and validated.
-   Private/staging routes are protected and excluded as appropriate.
-   Redirects and 404 behavior are tested.
-   Structured data is validated where implemented.
-   Search Console ownership is configured or assigned as a launch task.
-   No critical SEO regression remains unresolved.

## 16. Deployment and launch checklist

### Before deployment

-   [ ] Confirm canonical domain and `www`/apex preference.
-   [ ] Confirm HTTPS and DNS configuration.
-   [ ] Inventory routes and classify indexability.
-   [ ] Complete page titles and descriptions.
-   [ ] Add canonical URLs.
-   [ ] Add robots directives.
-   [ ] Generate sitemap.
-   [ ] Add applicable structured data.
-   [ ] Configure redirects and 404 behavior.
-   [ ] Check internal links and navigation.
-   [ ] Check image alt text and performance.
-   [ ] Check mobile usability and accessibility.
-   [ ] Ensure staging/preview is not indexable.
-   [ ] Run automated SEO tests.
-   [ ] Review privacy, contact, company, shipping, and legal details
    where applicable.

### Immediately after deployment

-   [ ] Open canonical homepage over HTTPS.
-   [ ] Test apex and `www` redirects.
-   [ ] Test important routes and statuses.
-   [ ] Open `/robots.txt`.
-   [ ] Open `/sitemap.xml`.
-   [ ] Inspect rendered title, description, canonical, robots, and
    social metadata.
-   [ ] Validate structured data.
-   [ ] Test redirects and missing pages.
-   [ ] Check certificate validity and DNS.
-   [ ] Verify Search Console property.
-   [ ] Submit sitemap.
-   [ ] Inspect homepage and critical landing pages.
-   [ ] Confirm no accidental `noindex` or crawl block.
-   [ ] Check server errors and performance.

### After launch

-   [ ] Monitor indexing and crawl reports.
-   [ ] Monitor organic clicks, impressions, and conversions.
-   [ ] Fix critical crawl and server errors.
-   [ ] Update content when facts or offerings change.
-   [ ] Keep sitemap and structured data synchronized.
-   [ ] Review Core Web Vitals using field data when available.
-   [ ] Investigate significant traffic or indexing changes.

## 17. Feature-change SEO impact policy

Every new feature, action, modified component, removed feature, or route
change MUST be reviewed.

Ask:

1.  Does this create, remove, or change a public URL?
2.  Does it change purpose, title, description, canonical, or
    indexability?
3.  Does it change navigation, internal links, breadcrumbs, or
    hierarchy?
4.  Does it affect server rendering, status codes, redirects, or
    crawlability?
5.  Does it affect sitemap inclusion or `lastmod`?
6.  Does it change structured data or visible information represented by
    it?
7.  Does it create duplicate, filter, pagination, or parameter URLs?
8.  Does it affect image discovery, performance, mobile usability, or
    accessibility?
9.  Does it affect language versions or `hreflang`?
10. Does it expose private or user-specific content?

If yes:

-   Update relevant SEO implementation.
-   Update automated tests.
-   Update sitemap, metadata, canonical, redirects, or structured data
    as needed.
-   Re-run affected checks.
-   Update user-facing help/documentation when the feature changes
    guidance. This is a separate documentation review, not an SEO
    substitute.

If no SEO change is needed, record that the impact review was completed
when the project uses change-review records.

## 18. Common mistakes to avoid

-   Assuming meta keywords improve modern Google rankings.
-   Assuming sitemap submission guarantees indexing.
-   Assuming robots.txt protects private pages.
-   Blocking a page and expecting its `noindex` to be read.
-   Giving every page the same title, description, or canonical.
-   Canonicalizing all pages to the homepage.
-   Creating keyword-stuffed, thin, or doorway pages.
-   Publishing duplicates for every keyword variation.
-   Generating fake reviews, ratings, or structured data.
-   Adding schema that does not match visible content.
-   Returning `200` for missing pages.
-   Redirecting every deleted URL to the homepage.
-   Leaving staging sites indexable.
-   Building critical content only after client-side interactions
    without testing.
-   Lazy-loading the main above-the-fold image.
-   Creating infinite filter/parameter URLs.
-   Changing URLs without redirects.
-   Treating Lighthouse score as a ranking guarantee.
-   Expecting Sitelinks or rich results on demand.
-   Treating SEO as a one-time launch task.

## 19. Official references

Use current official documentation during implementation. Search
features and framework APIs can change.

### Google Search Central

-   SEO Starter Guide:
    https://developers.google.com/search/docs/fundamentals/seo-starter-guide
-   How Google Search works:
    https://developers.google.com/search/docs/fundamentals/how-search-works
-   Google Search Essentials:
    https://developers.google.com/search/docs/essentials
-   Crawling and indexing:
    https://developers.google.com/search/docs/crawling-indexing
-   Robots.txt:
    https://developers.google.com/search/docs/crawling-indexing/robots/intro
-   Robots meta tag:
    https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
-   Canonical URLs:
    https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
-   Sitemaps:
    https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
-   Redirects:
    https://developers.google.com/search/docs/crawling-indexing/301-redirects
-   Localized versions / hreflang:
    https://developers.google.com/search/docs/specialty/international/localized-versions
-   Structured data:
    https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data
-   Product structured data:
    https://developers.google.com/search/docs/appearance/structured-data/product
-   Page experience:
    https://developers.google.com/search/docs/appearance/page-experience
-   Core Web Vitals:
    https://developers.google.com/search/docs/appearance/core-web-vitals
-   Search Console: https://search.google.com/search-console
-   Rich Results Test: https://search.google.com/test/rich-results
-   PageSpeed Insights: https://pagespeed.web.dev/

### Standards and framework documentation

-   Schema.org: https://schema.org/
-   WCAG: https://www.w3.org/WAI/standards-guidelines/wcag/
-   Next.js Metadata API:
    https://nextjs.org/docs/app/getting-started/metadata-and-og-images
-   Next.js robots.txt:
    https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
-   Next.js sitemap:
    https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap

## 20. Final rule for AI agents and developers

When working on any project that includes this file:

1.  Read `SEO.md` before SEO work or changes to public routes/content.
2.  Inspect the actual repository, framework version, routing structure,
    rendering model, and existing SEO implementation before editing.
3.  Do not assume the project uses Next.js or copy framework-specific
    examples into another stack.
4.  Reuse and improve existing SEO utilities; avoid duplicate metadata
    systems.
5.  Make project-specific decisions from real routes and content. Never
    invent business facts, reviews, prices, addresses, or page content.
6.  Implement only applicable structured data and ensure it matches
    visible content.
7.  Add or update automated tests for every SEO-relevant behavior
    changed.
8.  Run the relevant test suite and report exactly what passed, failed,
    or could not be run.
9.  Validate built/deployed output when possible, not just source code.
10. Review SEO impact whenever a feature, action, route, content model,
    navigation element, or page is added, modified, or removed.
11. Update sitemap, redirects, metadata, canonicals, robots rules,
    structured data, and documentation whenever required.
12. Do not claim a page is indexed, ranks, or displays a rich result
    unless verified with reliable evidence.
13. Report remaining manual tasks, such as DNS verification, Search
    Console ownership, or third-party account setup.

**Definition of done:** SEO is complete only when applicable
requirements are implemented, tested, validated, and documented for the
actual project---not merely when metadata tags have been added.
