import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "تتبع الطلب",
  description: "تابع حالة طلبك من متجر الهدى.",
  siteOrigin,
  indexable: false,
});

export default function TrackLayout({ children }) {
  return children;
}
