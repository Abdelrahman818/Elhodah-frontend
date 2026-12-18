"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { endPoints } from "@/config";
import { Search, SlidersHorizontal } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import { Skeleton } from "@/components/shared/LoadingSkeleton";

export default function ShopCategoryClient({
  initialCategory,
  initialCategories,
  initialProducts,
  initialHasMore,
}) {
  const categories = initialCategories;
  const [products, setProducts] = useState(initialProducts);
  const [activeCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [errorMessage, setErrorMessage] = useState("");
  const categoryFilterRef = useRef(null);
  const skipInitialProductFetch = useRef(true);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) {
        setDebouncedSearch(search.trim());
        setPage(1);
      }
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    if (skipInitialProductFetch.current) {
      skipInitialProductFetch.current = false;
      return;
    }

    let active = true;
    const loadProducts = async () => {
      try {
        setLoading(true);
        const baseUrl = activeCategory === "All"
          ? endPoints.products
          : `${endPoints.products}/${encodeURIComponent(activeCategory)}`;
        const params = new URLSearchParams({ page: String(page), limit: "24" });
        if (debouncedSearch) params.set("search", debouncedSearch);
        const response = await fetch(`${baseUrl}?${params.toString()}`);
        const result = await response.json();
        if (!response.ok || !result.successful || !Array.isArray(result.data)) {
          throw new Error(result.msg || "تعذر تحميل المنتجات");
        }
        if (active) {
          setProducts((current) => page === 1 ? result.data : [...current, ...result.data]);
          setHasMore(result.pagination?.hasMore === true);
          setErrorMessage("");
        }
      } catch (error) {
        console.error("Fetch shop products error:", error);
        if (active) {
          if (page === 1) setProducts([]);
          setHasMore(false);
          setErrorMessage(error.message || "تعذر تحميل المنتجات. حاول مرة أخرى.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [activeCategory, debouncedSearch, page]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="w-full mx-auto px-4 pt-6 pb-6 bg-gray-900">
        <nav className="text-sm flex items-center gap-2 text-gray-500">
          <Link href="/" className="hover:text-emerald-700 transition">
            الرئيسية
          </Link>
          <span>/</span>
          <Link href="/shop" className="text-white transition hover:text-emerald-300">
            المتجر
          </Link>
          <span>/</span>
          <span className="font-medium text-white">{activeCategory}</span>
        </nav>
      </div>

      <section className="bg-gray-900 text-white py-16 text-center">
        <h1 className="mb-2 text-4xl font-bold">
          {activeCategory === "All" ? "المتجر" : `مفروشات ${activeCategory}`}
        </h1>
        <p className="text-gray-300">
          {activeCategory === "All"
            ? "تصفّح مفروشات السرير المتاحة واختر ما يناسبك."
            : `تصفّح المنتجات المتاحة في قسم ${activeCategory}.`}
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">ابحث عن منتج</span>
            <Search size={19} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              maxLength={100}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث عن منتج..."
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pr-11 pl-4 text-gray-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <details ref={categoryFilterRef} className="relative sm:w-64">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:border-emerald-700">
              <span className="flex items-center gap-2">
                <SlidersHorizontal size={18} aria-hidden="true" />
                التصنيف: {activeCategory}
              </span>
              <span aria-hidden="true">⌄</span>
            </summary>
            <div className="absolute right-0 z-10 mt-2 max-h-72 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
              <Link
                href="/shop"
                onClick={() => {
                  if (categoryFilterRef.current) {
                    categoryFilterRef.current.open = false;
                  }
                }}
                className="block w-full rounded-md px-3 py-2 text-right text-gray-700 hover:bg-gray-50"
              >
                كل التصنيفات
              </Link>
              {categories.map((item) => (
                <Link
                  key={item._id}
                  href={`/shop/${encodeURIComponent(item.name)}`}
                  onClick={() => {
                    if (categoryFilterRef.current) {
                      categoryFilterRef.current.open = false;
                    }
                  }}
                  className={`block w-full rounded-md px-3 py-2 text-right transition ${
                    activeCategory === item.name
                      ? "bg-emerald-50 font-medium text-emerald-800"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20">
        {errorMessage && (
          <p role="alert" className="mb-6 text-center text-red-700">
            {errorMessage}
          </p>
        )}
        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4" aria-busy="true">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="app-product-skeleton" key={index}>
                <Skeleton className="app-skeleton--image" />
                <Skeleton className="app-skeleton--line" />
                <Skeleton className="app-skeleton--line app-skeleton--short" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {!loading && !errorMessage && products.length === 0 && (
          <p className="text-center text-gray-500 mt-12">
            {search.trim() ? "لا توجد منتجات تطابق بحثك" : "لا توجد منتجات متاحة حاليًا"}
          </p>
        )}
        {!loading && hasMore && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg bg-emerald-700 px-6 py-3 font-medium text-white hover:bg-emerald-800"
            >
              تحميل المزيد
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
