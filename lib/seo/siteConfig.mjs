import {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  SITE_NAME,
} from "./constants.mjs";
import { shouldIndexDeployment } from "./indexingPolicy.mjs";
import { normalizeSiteOrigin } from "./metadata.mjs";

export { DEFAULT_SITE_DESCRIPTION, DEFAULT_SITE_TITLE, SITE_NAME };
export { shouldIndexDeployment };

export const isIndexableDeployment = shouldIndexDeployment({
  nodeEnv: process.env.NODE_ENV,
  vercelEnv: process.env.VERCEL_ENV,
  indexingSetting: process.env.SEO_INDEXING_ENABLED,
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

if (isIndexableDeployment && !configuredSiteUrl) {
  throw new Error(
    "Set NEXT_PUBLIC_SITE_URL to the canonical HTTPS storefront origin before enabling SEO indexing."
  );
}

export const siteOrigin = configuredSiteUrl
  ? normalizeSiteOrigin(configuredSiteUrl, {
      requireHttps: isIndexableDeployment,
    })
  : null;
