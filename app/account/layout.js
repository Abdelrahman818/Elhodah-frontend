import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "حسابي",
  description: "إدارة حسابك وطلباتك في متجر الهدى.",
  siteOrigin,
  indexable: false,
});

export default function AccountLayout({ children }) {
  return children;
}
