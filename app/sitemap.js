import {
  buildSitemapEntries,
} from "@/lib/seo/metadata.mjs";
import {
  isIndexableDeployment,
  siteOrigin,
} from "@/lib/seo/siteConfig.mjs";
import {
  ApiUnavailableError,
  getPublicCategories,
  getPublicSitemapProducts,
} from "@/lib/serverCatalog";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  if (!isIndexableDeployment || !siteOrigin) return [];

  try {
    const [categories, products] = await Promise.all([
      getPublicCategories(),
      getPublicSitemapProducts(),
    ]);
    return buildSitemapEntries({ siteOrigin, categories, products });
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error;
    console.error("Catalog API unavailable while generating sitemap:", error.message);
    return buildSitemapEntries({ siteOrigin });
  }
}
