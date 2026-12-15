import { notFound } from "next/navigation";
import ProductDetailsClient from "@/components/shop/ProductDetailsClient";
import ApiUnavailableNotice from "@/components/shared/ApiUnavailableNotice";
import {
  buildBreadcrumbStructuredData,
  buildProductStructuredData,
  cleanMetadataText,
  createPageMetadata,
  serializeJsonLd,
} from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";
import { getImageUrl } from "@/lib/imageUrl";
import { getProductPrice } from "@/lib/productPricing.mjs";
import {
  ApiUnavailableError,
  getPublicProduct,
} from "@/lib/serverCatalog";

export const dynamic = "force-dynamic";

async function getProductData(id) {
  const product = await getPublicProduct(id);
  if (!product) return null;

  const title = cleanMetadataText(product.title, 200);
  const price = getProductPrice(product, product.defaultSize);
  if (!product._id || !title || !Number.isFinite(price) || price < 0) {
    throw new Error(`Public product ${id} is missing required SEO/catalog fields.`);
  }

  return product;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  let product;
  try {
    product = await getProductData(id);
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error;
    return createPageMetadata({
      title: "مفروشات الهدى",
      description: "تصفّح مفروشات السرير المتاحة من الهدى.",
      siteOrigin,
      indexable: false,
    });
  }

  if (!product) {
    return createPageMetadata({
      title: "المنتج غير موجود",
      description: "هذا المنتج غير متاح في متجر الهدى.",
      siteOrigin,
      indexable: false,
    });
  }

  const title = cleanMetadataText(product.title, 200);
  if (!title) {
    throw new Error(`Public product ${id} is missing a title.`);
  }

  const description =
    cleanMetadataText(product.desc) ||
    `تعرّف على تفاصيل ${title} وسعره والخيارات المتاحة في متجر الهدى.`;
  const path = `/shop/item/${encodeURIComponent(String(id))}`;

  return createPageMetadata({
    title,
    description,
    canonicalPath: path,
    keywords: [title, product.category, "مفروشات السرير"].filter(Boolean),
    socialImage: getImageUrl(product.images, 1200),
    siteOrigin,
    indexable: isIndexableDeployment,
  });
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  let product;
  try {
    product = await getProductData(id);
  } catch (error) {
    if (!(error instanceof ApiUnavailableError)) throw error;
    console.error("Product catalog is unavailable:", error.message);
    return <ApiUnavailableNotice />;
  }
  if (!product) notFound();

  const productImages = Array.isArray(product.images)
    ? product.images.map((image) => getImageUrl(image, 1200)).filter(Boolean)
    : [];
  const productData = buildProductStructuredData(product, {
    siteOrigin,
    imageUrls: productImages,
  });
  const breadcrumbData = buildBreadcrumbStructuredData(
    [
      { name: "الرئيسية", path: "/" },
      { name: "المتجر", path: "/shop" },
      {
        name: cleanMetadataText(product.title, 200),
        path: `/shop/item/${encodeURIComponent(String(id))}`,
      },
    ],
    siteOrigin
  );

  return (
    <>
      {[productData, breadcrumbData].filter(Boolean).map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <ProductDetailsClient product={product} />
    </>
  );
}
