import {
  buildSitemapEntries,
} from "@/lib/seo/metadata.mjs";
import {
  isIndexableDeployment,
  siteOrigin,
} from "@/lib/seo/siteConfig.mjs";
import {
  getPublicCategories,
  getPublicSitemapProducts,
} from "@/lib/serverCatalog";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  if (!isIndexableDeployment || !siteOrigin) return [];

  const [categories, products] = await Promise.all([
    getPublicCategories(),
    getPublicSitemapProducts(),
  ]);
  return buildSitemapEntries({ siteOrigin, categories, products });
}
