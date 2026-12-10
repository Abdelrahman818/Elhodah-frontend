import { notFound, redirect } from "next/navigation";
import ShopCategoryClient from "@/components/shop/ShopCategoryClient";
import {
  buildBreadcrumbStructuredData,
  buildCollectionStructuredData,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";
import { getImageUrl } from "@/lib/imageUrl";
import {
  getPublicCategories,
  getPublicProducts,
} from "@/lib/serverCatalog";

export const dynamic = "force-dynamic";

async function getCategoryData(categorySlug) {
  if (categorySlug === "All") return null;
  if (typeof categorySlug !== "string") return null;

  const categories = await getPublicCategories();
  const exactMatch = categories.find(
    (category) => category.name === categorySlug
  );
  if (exactMatch) return exactMatch;

  let decodedSlug;
  try {
    decodedSlug = decodeURIComponent(categorySlug);
  } catch (error) {
    if (error instanceof URIError) return null;
    throw error;
  }
  return categories.find((category) => category.name === decodedSlug) || null;
}

function getCategoryDescription(categoryName) {
  return `تصفّح مفروشات ${categoryName} المتاحة من الهدى، وراجع صور المنتجات وأوصافها وأسعارها قبل الطلب.`;
}

export async function generateMetadata({ params }) {
  const { category: categorySlug } = await params;
  const category = await getCategoryData(categorySlug);

  if (!category) {
    return createPageMetadata({
      title: "القسم غير موجود",
      description: "هذا القسم غير متاح في متجر الهدى.",
      siteOrigin,
      indexable: false,
    });
  }

  const productPage = await getPublicProducts({
    category: category.name,
    page: 1,
    limit: 24,
  });
  const description = getCategoryDescription(category.name);

  return createPageMetadata({
    title: `مفروشات ${category.name}`,
    description,
    canonicalPath: `/shop/${encodeURIComponent(category.name)}`,
    keywords: [`مفروشات ${category.name}`, category.name, "مفروشات السرير"],
    socialImage: getImageUrl(category.imgUrl, 1200),
    siteOrigin,
    indexable: isIndexableDeployment && productPage.products.length > 0,
  });
}

export default async function ShopCategoryPage({ params }) {
  const { category: categorySlug } = await params;
  if (categorySlug === "All") redirect("/shop");

  const category = await getCategoryData(categorySlug);
  if (!category) notFound();

  const [categories, productPage] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({
      category: category.name,
      page: 1,
      limit: 24,
    }),
  ]);
  if (productPage.products.length === 0) notFound();

  const description = getCategoryDescription(category.name);
  const structuredData = [
    buildCollectionStructuredData({
      name: category.name,
      description,
      path: `/shop/${encodeURIComponent(category.name)}`,
      products: productPage.products,
      siteOrigin,
    }),
    buildBreadcrumbStructuredData(
      [
        { name: "الرئيسية", path: "/" },
        { name: "المتجر", path: "/shop" },
        {
          name: category.name,
          path: `/shop/${encodeURIComponent(category.name)}`,
        },
      ],
      siteOrigin
    ),
  ].filter(Boolean);

  return (
    <>
      {structuredData.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <ShopCategoryClient
        key={category.name}
        initialCategory={category.name}
        initialCategories={categories}
        initialProducts={productPage.products}
        initialHasMore={productPage.hasMore}
      />
    </>
  );
}
