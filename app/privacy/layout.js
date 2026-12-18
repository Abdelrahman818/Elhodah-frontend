import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "سياسة الخصوصية",
  description:
    "تعرف على كيفية جمع واستخدام وحماية بياناتك عند التسوق في متجر الهدى.",
  canonicalPath: "/privacy",
  siteOrigin,
  indexable: isIndexableDeployment,
});

export default function PrivacyLayout({ children }) {
  return children;
}
