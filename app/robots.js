import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export default function robots() {
  const rules = {
    rules: {
      userAgent: "*",
      allow: "/",
    },
  };

  if (!isIndexableDeployment || !siteOrigin) return rules;

  return {
    ...rules,
    sitemap: new URL("/sitemap.xml", siteOrigin).toString(),
  };
}
