"use client";

import { endPoints } from "@/config";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CATALOG_IMAGE_FALLBACK, getImageUrl } from "@/lib/imageUrl";

export default function Categories() {
  const [categories, setCategories] = useState([]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(endPoints.categories());
      const json = await res.json();
      if (!res.ok || !json.successful || !Array.isArray(json.data)) {
        throw new Error(json.msg || "Failed to fetch categories");
      }
      return json.data;
    } catch (error) {
      console.error("Failed to fetch categories:", error.message);
      return [];
    }
  };

  useEffect(() => {
    let active = true;
    fetchCategories().then((result) => {
      if (active) setCategories(result);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        اكتشف الأقسام
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {categories.length > 0 && categories?.map((cat) => (
          <Link
            key={cat._id}
            href={`/shop/${encodeURIComponent(cat.name)}`}
            className="relative group overflow-hidden rounded-lg shadow-lg cursor-pointer"
          >
            <img
              src={getImageUrl(cat.imgUrl, 480) || CATALOG_IMAGE_FALLBACK}
              alt={cat.name}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(event) => { event.currentTarget.src = CATALOG_IMAGE_FALLBACK; }}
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
