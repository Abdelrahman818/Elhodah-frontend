import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "الدخول والتسجيل",
  description: "سجّل الدخول إلى حساب الهدى أو أنشئ حسابًا جديدًا.",
  siteOrigin,
  indexable: false,
});

export default function AuthLayout({ children }) {
  return children;
}
