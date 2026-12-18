import { SITE_NAME } from "./constants.mjs";
import { getProductPrice } from "../productPricing.mjs";

const MAX_DESCRIPTION_LENGTH = 160;
const MAX_TITLE_LENGTH = 70;

export function normalizeSiteOrigin(value, { requireHttps = false } = {}) {
  const parsed = new URL(value);
  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an origin such as https://shop.example.com."
    );
  }

  if (requireHttps && parsed.protocol !== "https:") {
    throw new Error("The canonical production site origin must use HTTPS.");
  }

  return parsed.origin;
}

export function absoluteSiteUrl(path, origin) {
  if (!origin || typeof path !== "string" || !path.startsWith("/")) {
    return undefined;
  }

  const resolved = new URL(path, origin);
  if (resolved.origin !== new URL(origin).origin) {
    throw new Error("SEO URLs must remain on the configured canonical origin.");
  }

  return resolved.toString();
}

export function normalizeHttpUrl(value, origin) {
  if (typeof value !== "string" || !value.trim()) return undefined;

  try {
    const resolved = origin ? new URL(value, origin) : new URL(value);
    if (!["http:", "https:"].includes(resolved.protocol)) return undefined;
    if (resolved.username || resolved.password) return undefined;
    return resolved.toString();
  } catch (error) {
    if (error instanceof TypeError) return undefined;
    throw error;
  }
}

export function cleanMetadataText(value, maxLength = MAX_DESCRIPTION_LENGTH) {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function createPageMetadata({
  title,
  description,
  canonicalPath,
  keywords = [],
  socialImage,
  indexable = true,
  siteOrigin,
}) {
  const pageTitle = cleanMetadataText(title, MAX_TITLE_LENGTH) || SITE_NAME;
  const pageDescription = cleanMetadataText(description);
  const shouldIndex = Boolean(indexable && siteOrigin);
  const canonical = shouldIndex
    ? absoluteSiteUrl(canonicalPath, siteOrigin)
    : undefined;
  const image = normalizeHttpUrl(socialImage, siteOrigin);
  const socialTitle = pageTitle.includes(SITE_NAME)
    ? pageTitle
    : `${pageTitle} | ${SITE_NAME}`;
  const robots = {
    index: shouldIndex,
    follow: true,
    googleBot: {
      index: shouldIndex,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };

  return {
    title: pageTitle,
    description: pageDescription,
    ...(keywords.length
      ? {
          keywords: keywords
            .map((keyword) => cleanMetadataText(keyword, 100))
            .filter(Boolean),
        }
      : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    robots,
    openGraph: {
      type: "website",
      locale: "ar_EG",
      siteName: SITE_NAME,
      title: socialTitle,
      description: pageDescription,
      ...(canonical ? { url: canonical } : {}),
      ...(image ? { images: [{ url: image, alt: pageTitle }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: socialTitle,
      description: pageDescription,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function buildSiteStructuredData(
  siteOrigin,
  socials = [],
  contactInfo = {}
) {
  if (!siteOrigin) return [];

  const organizationId = `${siteOrigin}/#organization`;
  const websiteId = `${siteOrigin}/#website`;
  const contactPoint =
    contactInfo.phoneInternational || contactInfo.email
      ? {
          "@type": "ContactPoint",
          contactType: "customer service",
          ...(contactInfo.phoneInternational
            ? { telephone: contactInfo.phoneInternational }
            : {}),
          ...(contactInfo.email ? { email: contactInfo.email } : {}),
          availableLanguage: ["Arabic"],
        }
      : undefined;
  const sameAs = socials
    .filter((social) => social.schemaEligible)
    .map((social) => {
      const profile = normalizeHttpUrl(social.href);
      if (!profile) return undefined;
      const url = new URL(profile);
      url.search = "";
      url.hash = "";
      return url.toString().replace(/\/$/, "");
    })
    .filter(Boolean);

  return [
    {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      "@id": organizationId,
      name: SITE_NAME,
      url: siteOrigin,
      ...(sameAs.length ? { sameAs } : {}),
      ...(contactPoint ? { contactPoint } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": websiteId,
      name: SITE_NAME,
      url: siteOrigin,
      inLanguage: "ar-EG",
      publisher: { "@id": organizationId },
    },
  ];
}

export function buildProductStructuredData(
  product,
  { siteOrigin, imageUrls = [] } = {}
) {
  const name = cleanMetadataText(product?.title, 200);
  const id = product?._id || product?.id;
  if (!name || !id) return null;

  const productUrl = absoluteSiteUrl(
    `/shop/item/${encodeURIComponent(String(id))}`,
    siteOrigin
  );
  const description = cleanMetadataText(product.desc, 5000);
  const images = imageUrls
    .map((image) => normalizeHttpUrl(image, siteOrigin))
    .filter(Boolean);
  const price = getProductPrice(product, product.defaultSize);
  const offers =
    Number.isFinite(price) && price >= 0
      ? {
          "@type": "Offer",
          ...(productUrl ? { url: productUrl } : {}),
          priceCurrency: "EGP",
          price: String(price),
          ...(typeof product.stock === "boolean"
            ? {
                availability: `https://schema.org/${
                  product.stock ? "InStock" : "OutOfStock"
                }`,
              }
            : {}),
          seller: {
            "@type": "Organization",
            name: SITE_NAME,
          },
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    ...(productUrl ? { "@id": `${productUrl}#product`, url: productUrl } : {}),
    name,
    ...(description ? { description } : {}),
    ...(images.length ? { image: images } : {}),
    ...(offers ? { offers } : {}),
  };
}

export function buildBreadcrumbStructuredData(items, siteOrigin) {
  if (!siteOrigin || !Array.isArray(items) || items.length < 2) return null;

  const itemListElement = items.map((item, index) => {
    const itemUrl = absoluteSiteUrl(item.path, siteOrigin);
    if (!itemUrl || !item.name) {
      throw new Error("Breadcrumb items require a name and canonical path.");
    }

    return {
      "@type": "ListItem",
      position: index + 1,
      name: cleanMetadataText(item.name, 200),
      item: itemUrl,
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
}

export function buildCollectionStructuredData({
  name,
  description,
  path,
  products,
  siteOrigin,
}) {
  const collectionUrl = absoluteSiteUrl(path, siteOrigin);
  if (!collectionUrl) return null;

  const itemListElement = products.map((product, index) => {
    const id = product?._id || product?.id;
    const productName = cleanMetadataText(product?.title, 200);
    if (!id || !productName) {
      throw new Error("Collection products must have an ID and title.");
    }

    return {
      "@type": "ListItem",
      position: index + 1,
      name: productName,
      url: absoluteSiteUrl(
        `/shop/item/${encodeURIComponent(String(id))}`,
        siteOrigin
      ),
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${collectionUrl}#collection`,
    url: collectionUrl,
    name: cleanMetadataText(name, 200),
    description: cleanMetadataText(description),
    mainEntity: {
      "@type": "ItemList",
      itemListElement,
    },
  };
}

export function buildSitemapEntries({
  siteOrigin,
  categories = [],
  products = [],
}) {
  if (!siteOrigin) return [];

  const urls = new Map();
  const add = (path, lastModified) => {
    const url = absoluteSiteUrl(path, siteOrigin);
    if (!url) return;
    const entry = {};
    if (lastModified && !Number.isNaN(new Date(lastModified).getTime())) {
      entry.lastModified = new Date(lastModified);
    }
    urls.set(url, { url, ...entry });
  };

  ["/", "/about", "/contact", "/help", "/ourTerms", "/privacy"].forEach((path) =>
    add(path)
  );

  const latestProductUpdateByCategory = new Map();
  const productCountByCategory = new Map();
  for (const product of products) {
    const id = product?._id || product?.id;
    if (!id || !cleanMetadataText(product?.title, 200)) {
      throw new Error("Public sitemap products must have an ID and title.");
    }

    add(`/shop/item/${encodeURIComponent(String(id))}`, product.updatedAt);
    if (product.category) {
      productCountByCategory.set(
        product.category,
        (productCountByCategory.get(product.category) || 0) + 1
      );
    }
    const updatedAt = product.updatedAt ? new Date(product.updatedAt) : null;
    if (updatedAt && !Number.isNaN(updatedAt.getTime()) && product.category) {
      const current = latestProductUpdateByCategory.get(product.category);
      if (!current || updatedAt > current) {
        latestProductUpdateByCategory.set(product.category, updatedAt);
      }
    }
  }

  for (const category of categories) {
    if (
      category?.isActive !== true ||
      !cleanMetadataText(category.name, 200) ||
      category.name === "All" ||
      (productCountByCategory.get(category.name) || 0) === 0
    ) {
      continue;
    }

    const categoryUpdate = new Date(category.updatedAt);
    const productUpdate = latestProductUpdateByCategory.get(category.name);
    const latestUpdate =
      !Number.isNaN(categoryUpdate.getTime()) &&
      (!productUpdate || categoryUpdate > productUpdate)
        ? categoryUpdate
        : productUpdate;

    add(`/shop/${encodeURIComponent(category.name)}`, latestUpdate);
  }

  if (products.length > 0) add("/shop");

  if (urls.size > 50000) {
    throw new Error(
      "The catalog exceeds the single-sitemap URL limit; implement sitemap splitting."
    );
  }

  return [...urls.values()];
}

export function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
