import Image from "next/image";
import Link from "next/link";
import { CATALOG_IMAGE_FALLBACK, getImageUrl } from "@/lib/imageUrl";

export default function Categories({ categories }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        اكتشف الأقسام
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            href={`/shop/${encodeURIComponent(cat.name)}`}
            className="relative group overflow-hidden rounded-lg shadow-lg cursor-pointer"
          >
            <Image
              src={getImageUrl(cat.imgUrl, 480) || CATALOG_IMAGE_FALLBACK}
              alt={cat.name}
              width={480}
              height={320}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              unoptimized
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-white text-lg font-semibold">
                {cat.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
