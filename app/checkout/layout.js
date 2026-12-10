import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "إتمام الطلب",
  description: "راجع سلتك وأكمل طلبك من متجر الهدى.",
  siteOrigin,
  indexable: false,
});

export default function CheckoutLayout({ children }) {
  return children;
}
