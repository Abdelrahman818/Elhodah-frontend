// import MetaPixel from "@/components/analytics/MetaPixel";
import HelpShortcut from "@/components/layout/HelpShortcut";
// import { Analytics } from "@vercel/analytics/next"
import { MainProvider } from "@/context/MainContext";
import { UserProvider } from "@/context/UserContext";
import { contactInfo } from "@/constants/contactInfo";
import { socialLinks } from "@/constants/socialLinks";
import {
  buildSiteStructuredData,
  serializeJsonLd,
} from "@/lib/seo/metadata.mjs";
import {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  SITE_NAME,
  isIndexableDeployment,
  siteOrigin,
} from "@/lib/seo/siteConfig.mjs";
import { Toaster } from "react-hot-toast";

import "@/styles/globals.css";
import "@/styles/metaPixel.css";

const siteStructuredData = buildSiteStructuredData(
  siteOrigin,
  socialLinks,
  contactInfo
);

export const metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: {
    default: DEFAULT_SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  keywords: [
    SITE_NAME,
    "مفروشات السرير",
    "ملايات سرير",
    "مفروشات غرف النوم",
    "أغطية السرير",
    "تسوق مفروشات أونلاين",
    "مفروشات في مصر",
  ],
  referrer: "strict-origin-when-cross-origin",
  robots: {
    index: isIndexableDeployment,
    follow: true,
    googleBot: {
      index: isIndexableDeployment,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        // <Analytics>
          <Toaster
            position="top-center"
            reverseOrder={false}
            toastOptions={{ icon: null }}
          />
          {siteStructuredData.map((structuredData) => (
            <script
              key={structuredData["@id"]}
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: serializeJsonLd(structuredData),
              }}
            />
          ))}
          <UserProvider>
            <MainProvider>
              <HelpShortcut />
              {children}
            </MainProvider>
          </UserProvider>
          // <MetaPixel />
        // </Analytics>
      </body>
    </html>
  );
}
