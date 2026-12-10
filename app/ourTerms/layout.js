import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "الشروط والأحكام",
  description:
    "اقرأ شروط وأحكام التسوق والطلبات والاستبدال في متجر الهدى قبل إتمام عملية الشراء.",
  canonicalPath: "/ourTerms",
  siteOrigin,
  indexable: isIndexableDeployment,
});

export default function TermsLayout({ children }) {
  return children;
}
