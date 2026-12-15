import Image from "next/image";
import Link from "next/link";
import { CATALOG_IMAGE_FALLBACK, getImageUrl } from "@/lib/imageUrl";
import { getProductPrice } from "@/lib/productPricing.mjs";

export default function ProductCard({ product, imageWidth = 480 }) {
  const image = getImageUrl(product.images, imageWidth) || CATALOG_IMAGE_FALLBACK;
  const price = getProductPrice(product, product.defaultSize);

  return (
    <Link
      href={`/shop/item/${encodeURIComponent(String(product._id))}`}
      className="group overflow-hidden rounded-xl bg-white text-right shadow-md transition hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={image}
          alt={product.images?.length ? product.title : ""}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.stock === false && (
          <span className="absolute right-3 top-3 rounded-full bg-gray-900/90 px-3 py-1 text-xs font-semibold text-white">
            نفد المخزون
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="mb-1 font-semibold text-gray-800">{product.title}</h3>
        <p className="font-bold text-emerald-700">{price} جنيه</p>
      </div>
    </Link>
  );
}
