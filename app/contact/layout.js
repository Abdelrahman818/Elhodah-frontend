import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "تواصل معنا",
  description:
    "تواصل مع الهدى هاتفياً أو عبر البريد الإلكتروني ونموذج الرسائل للاستفسار عن مفروشات السرير والطلبات.",
  canonicalPath: "/contact",
  siteOrigin,
  indexable: isIndexableDeployment,
});

export default function ContactLayout({ children }) {
  return children;
}
