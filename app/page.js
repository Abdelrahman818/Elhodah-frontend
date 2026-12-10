import Categories from "@/components/home/Categories";
import Featured from "@/components/home/Featured";
import WhyUs from "@/components/home/WhyUs";
import Hero from "@/components/home/Hero";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";
import {
  getPublicCategories,
  getPublicProducts,
} from "@/lib/serverCatalog";

import "../styles/home.css";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "مفروشات السرير",
  description:
    "تسوّق مفروشات السرير من الهدى. اكتشف المنتجات المتاحة، راجع تفاصيلها، وأكمل طلبك بخطوات واضحة.",
  canonicalPath: "/",
  keywords: ["مفروشات السرير", "ملايات سرير", "تسوق مفروشات أونلاين"],
  socialImage: "/hero.jpeg",
  siteOrigin,
  indexable: isIndexableDeployment,
});

export default async function Home() {
  const [categories, featuredPage] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ featured: true, limit: 8 }),
  ]);

  return (
    <div className="home-container">

      <Header />

      <Hero />

      <Categories categories={categories} />

      <Featured products={featuredPage.products} />

      <WhyUs />

      <Footer />

    </div>
  );
}
