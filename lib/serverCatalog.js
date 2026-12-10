import { BASE_API_URL } from "@/config";

const CATALOG_REVALIDATE_SECONDS = 60;
const SITEMAP_PRODUCT_LIMIT = 50000;
const API_HEADERS = { Accept: "application/json" };

export class ApiUnavailableError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = "ApiUnavailableError";
    if (cause) this.cause = cause;
  }
}

function getApiUrl(path) {
  const origin = BASE_API_URL.replace(/\/+$/, "");
  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch (error) {
    throw new ApiUnavailableError("The configured API origin is invalid.", error);
  }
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
    throw new ApiUnavailableError(
      "Set NEXT_PUBLIC_API_URL to the public HTTPS API origin for production catalog rendering."
    );
  }
  return `${origin}${path}`;
}

async function fetchPayload(url, context, { allowNotFound = false } = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: API_HEADERS,
      next: { revalidate: CATALOG_REVALIDATE_SECONDS },
    });
  } catch (error) {
    throw new ApiUnavailableError(`${context} could not reach the API.`, error);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiUnavailableError(`${context} returned a non-JSON response.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new ApiUnavailableError(`${context} returned invalid JSON.`, error);
  }

  if (allowNotFound && response.status === 404) return null;
  if (!response.ok) {
    throw new ApiUnavailableError(`${context} failed with HTTP ${response.status}.`);
  }
  if (!payload || payload.successful !== true) {
    throw new ApiUnavailableError(payload?.msg || `${context} returned an invalid response.`);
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
  const payload = await fetchPayload(url, "Loading product", { allowNotFound: true });
  if (!payload) return null;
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
