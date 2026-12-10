import ShopClient from "@/components/shop/ShopClient";
import ApiUnavailableNotice from "@/components/shared/ApiUnavailableNotice";
import {
  buildBreadcrumbStructuredData,
  buildCollectionStructuredData,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";
import {
  ApiUnavailableError,
  getPublicCategories,
  getPublicProducts,
} from "@/lib/serverCatalog";

const description =
  "تصفّح مفروشات السرير المتاحة من الهدى، وراجع صور المنتجات وأوصافها وأسعارها قبل الطلب.";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  let productPage;
  try {
    productPage = await getPublicProducts({ page: 1, limit: 24 });
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error;
    return createPageMetadata({
      title: "تسوق مفروشات السرير",
      description,
      canonicalPath: "/shop",
      keywords: ["تسوق مفروشات السرير", "ملايات سرير", "مفروشات أونلاين"],
      socialImage: "/hero.jpeg",
      siteOrigin,
      indexable: false,
    });
  }
  return createPageMetadata({
    title: "تسوق مفروشات السرير",
    description,
    canonicalPath: "/shop",
    keywords: ["تسوق مفروشات السرير", "ملايات سرير", "مفروشات أونلاين"],
    socialImage: "/hero.jpeg",
    siteOrigin,
    indexable: isIndexableDeployment && productPage.products.length > 0,
  });
}

export default async function ShopPage() {
  let categories;
  let productPage;
  try {
    [categories, productPage] = await Promise.all([
      getPublicCategories(),
      getPublicProducts({ page: 1, limit: 24 }),
    ]);
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error;
    console.error("Shop catalog is unavailable:", error.message);
    return <ApiUnavailableNotice />;
  }
  const collectionData =
    productPage.products.length > 0
      ? buildCollectionStructuredData({
          name: "متجر الهدى",
          description,
          path: "/shop",
          products: productPage.products,
          siteOrigin,
        })
      : null;
  const breadcrumbData = productPage.products.length
    ? buildBreadcrumbStructuredData(
        [
          { name: "الرئيسية", path: "/" },
          { name: "المتجر", path: "/shop" },
        ],
        siteOrigin
      )
    : null;

  return (
    <>
      {[collectionData, breadcrumbData].filter(Boolean).map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <ShopClient
        initialCategories={categories}
        initialProducts={productPage.products}
        initialHasMore={productPage.hasMore}
      />
    </>
  );
}
