"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { endPoints } from "@/config";
import { Loader2, Search, SlidersHorizontal } from "lucide-react";
import { getImageUrl } from "@/lib/imageUrl";
import {
  fetchDemoCategories,
  fetchDemoProducts,
  getDemoImageSrc,
  isDemoMode,
} from "@/lib/demoMode";

export default function ShopPage() {
  const [categories, setCategories] = useState(["All"]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const router = useRouter();
  const categoryFilterRef = useRef(null);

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
    let active = true;
    const loadCategories = async () => {
      try {
        if (isDemoMode) {
          const demoCategories = await fetchDemoCategories();
          if (active) setCategories(["All", ...demoCategories.map((category) => category.name)]);
          return;
        }

        const response = await fetch(endPoints.categories());
        const result = await response.json();
        if (!response.ok || !result.successful) {
          throw new Error(result.msg || "تعذر تحميل التصنيفات");
        }
        if (active) setCategories(["All", ...result.data.map((category) => category.name)]);
      } catch (error) {
        console.error("Fetch shop categories error:", error);
      }
    };
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        setLoading(true);
        if (isDemoMode) {
          const demoProducts = await fetchDemoProducts();
          const query = debouncedSearch.toLocaleLowerCase();
          const filtered = demoProducts.filter((product) => (
            (activeCategory === "All" || product.category === activeCategory) &&
            (!query || [product.title, product.desc, product.category]
              .filter(Boolean)
              .some((value) => value.toLocaleLowerCase().includes(query)))
          ));
          if (active) {
            setProducts((current) => page === 1
              ? filtered.slice(0, 24)
              : [...current, ...filtered.slice((page - 1) * 24, page * 24)]);
            setHasMore(filtered.length > page * 24);
          }
          return;
        }

        const baseUrl = activeCategory === "All"
          ? endPoints.products
          : `${endPoints.products}/${encodeURIComponent(activeCategory)}`;
        const params = new URLSearchParams({ page: String(page), limit: "24" });
        if (debouncedSearch) params.set("search", debouncedSearch);
        const response = await fetch(`${baseUrl}?${params.toString()}`);
        const result = await response.json();
        if (!response.ok || !result.successful) {
          throw new Error(result.msg || "تعذر تحميل المنتجات");
        }
        if (active) {
          setProducts((current) => page === 1 ? result.data : [...current, ...result.data]);
          setHasMore(result.pagination?.hasMore === true);
        }
      } catch (error) {
        console.error("Fetch shop products error:", error);
        if (active && page === 1) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [activeCategory, debouncedSearch, page]);

  const updateCategory = (category) => {
    setActiveCategory(category);
    setPage(1);
    setProducts([]);
  };

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Breadcrumb */}
      <div className="w-full mx-auto px-4 pt-6 pb-6 bg-gray-900">
        <nav className="text-sm flex items-center gap-2 text-gray-500">
          <button onClick={() => router.push("/")} className="hover:text-emerald-700 transition">الرئيسية</button>
          <span>/</span>
          <span className="text-white hover:text-emerald-700 transition cursor-default font-medium">المتجر</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="bg-gray-900 text-white py-12 text-center">
        <h1 className="text-4xl font-bold mb-2">المتجر</h1>
        <p className="text-gray-300">
          {activeCategory === "All" ? "اختر ستايلك من أحدث المنتجات" : `تصفح منتجات قسم ${activeCategory}`}
        </p>
      </section>

      {/* Search and collapsed category filter */}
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
                التصنيف: {activeCategory === "All" ? "الكل" : activeCategory}
              </span>
              <span aria-hidden="true">⌄</span>
            </summary>
            <div className="absolute right-0 z-10 mt-2 max-h-72 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => {
                    updateCategory(category);
                    categoryFilterRef.current.open = false;
                  }}
                  className={`block w-full rounded-md px-3 py-2 text-right transition ${
                    activeCategory === category
                      ? "bg-emerald-50 font-medium text-emerald-800"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {category === "All" ? "كل التصنيفات" : category}
                </button>
              ))}
            </div>
          </details>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-4">
            <Loader2 className="animate-spin text-emerald-700" size={40} />
            <span>جاري تحميل المنتجات...</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {products.map((product) => (
              <button
                type="button"
                key={product._id}
                onClick={() =>
                  router.push(`/shop/item/${product._id}`)
                }
                className="bg-white rounded-xl shadow-md overflow-hidden text-right cursor-pointer group hover:shadow-lg transition"
              >
                <img
                  src={product.images && product.images.length > 0 ? (isDemoMode ? getDemoImageSrc(product.images) : getImageUrl(product.images[0], 480)) : "https://placehold.co/400x300?text=" + product.title}
                  alt={product.title}
                  className="w-full h-48 sm:h-56 md:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { e.target.src = "https://placehold.co/400x300?text=" + product.title }}
                />

                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {product.title}
                  </h3>
                  <p className="text-emerald-700 font-bold">
                    {product.price} جنيه
                  </p>
              </div>
              </button>
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <p className="text-center text-gray-500 mt-12">
            {search.trim() ? "لا توجد منتجات تطابق بحثك" : "لا توجد منتجات في هذا القسم"}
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
