import { BASE_API_URL } from "@/config";

const CATALOG_REVALIDATE_SECONDS = 60;
const SITEMAP_PRODUCT_LIMIT = 50000;
const API_HEADERS = { Accept: "application/json" };

function getApiUrl(path) {
  const origin = BASE_API_URL.replace(/\/+$/, "");
  const parsedOrigin = new URL(origin);
  const hostname = parsedOrigin.hostname.toLowerCase();
  const isLoopback =
    hostname === "localhost" ||
    hostname === "[::1]" ||
    /^127(?:\.\d{1,3}){3}$/.test(hostname) ||
    hostname.endsWith(".localhost");

  if (
    process.env.NODE_ENV === "production" &&
    (parsedOrigin.protocol !== "https:" || isLoopback)
  ) {
    throw new Error(
      "Set NEXT_PUBLIC_API_URL to the public HTTPS API origin for production catalog rendering."
    );
  }
  return `${origin}${path}`;
}

async function fetchPayload(url, context) {
  const response = await fetch(url, {
    headers: API_HEADERS,
    next: { revalidate: CATALOG_REVALIDATE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`${context} failed with HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!payload || payload.successful !== true) {
    throw new Error(payload?.msg || `${context} returned an invalid response.`);
  }
  return payload;
}

export async function getPublicCategories() {
  const payload = await fetchPayload(
    getApiUrl("/api/categories"),
    "Loading public categories"
  );
  if (!Array.isArray(payload.data)) {
    throw new Error("The categories API returned an invalid data list.");
  }
  return payload.data.filter(
    (category) =>
      category?.isActive === true && Number(category.productsCount) > 0
  );
}

export async function getPublicProduct(id) {
  const url = getApiUrl(`/api/products/item/${encodeURIComponent(String(id))}`);
  const response = await fetch(url, {
    headers: API_HEADERS,
    next: { revalidate: CATALOG_REVALIDATE_SECONDS },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Loading product failed with HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!payload || payload.successful !== true) {
    throw new Error(payload?.msg || "The product API returned an invalid response.");
  }
  return payload.data && typeof payload.data === "object" ? payload.data : null;
}

export async function getPublicProducts({
  category,
  page = 1,
  limit = 24,
  featured = false,
} = {}) {
  const path = featured
    ? "/api/products/featured"
    : category
      ? `/api/products/${encodeURIComponent(category)}`
      : "/api/products";
  const url = new URL(getApiUrl(path));
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));

  const payload = await fetchPayload(url.toString(), "Loading public products");
  if (
    !Array.isArray(payload.data) ||
    typeof payload.pagination?.hasMore !== "boolean"
  ) {
    throw new Error("The products API returned an invalid paginated response.");
  }

  return {
    products: payload.data,
    hasMore: payload.pagination.hasMore,
  };
}

export async function getPublicSitemapProducts() {
  const products = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const result = await getPublicProducts({ page, limit: 100 });
    if (result.products.length === 0 && result.hasMore) {
      throw new Error("The products API reported more pages without returning products.");
    }
    products.push(...result.products);
    if (products.length > SITEMAP_PRODUCT_LIMIT) {
      throw new Error(
        "The public catalog exceeds 50,000 products; sitemap splitting is required."
      );
    }
    hasMore = result.hasMore;
    page += 1;
    if (page > 10000 && hasMore) {
      throw new Error("The products API exceeded its supported page range.");
    }
  }

  return products;
}
