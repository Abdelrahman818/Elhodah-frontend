"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { endPoints } from "@/config";
import { useUser } from "@/context/UserContext";
import { clearAccessToken } from "@/lib/authToken";
import { getProductColorLabel } from "@/lib/productColor.mjs";
import { Skeleton } from "@/components/shared/LoadingSkeleton";

const statusLabels = {
  pending: "قيد المراجعة",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  "in delivery": "قيد التوصيل",
  completed: "تم التسليم",
  cancelled: "ملغي",
};

export default function TrackOrder({ initialOrderId }) {
  const router = useRouter();
  const { user, accessToken, loading: authLoading } = useUser();
  const [orderReference, setOrderReference] = useState(initialOrderId);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadOrder = useCallback(async (value) => {
    const reference = value.trim();
    setOrder(null);
    setError("");

    if (!/^(?:ord-)?\d+$/i.test(reference)) {
      setError("أدخل رقم طلب صحيحاً، مثل ord-0001.");
      return;
    }

    if (authLoading) return;
    if (!user || !accessToken) {
      const returnPath = `/track?orderId=${encodeURIComponent(reference)}`;
      router.replace(`/auth/login?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(endPoints.trackOrder(reference), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (response.status === 401) clearAccessToken();
      if (!response.ok || !result.successful) {
        throw new Error(result.msg || "تعذر العثور على الطلب.");
      }
      setOrder(result.data);
    } catch (requestError) {
      console.error("Order tracking failed:", requestError);
      setError(requestError.message || "تعذر تحميل حالة الطلب. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }, [accessToken, authLoading, router, user]);

  useEffect(() => {
    if (!initialOrderId) return;
    setOrderReference(initialOrderId);
    loadOrder(initialOrderId);
  }, [initialOrderId, loadOrder]);

  const handleSubmit = (event) => {
    event.preventDefault();
    loadOrder(orderReference);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-gray-900 px-4 py-16 text-center text-white">
        <h1 className="mb-3 text-4xl font-bold">تتبع طلبك</h1>
        <p className="text-gray-300">أدخل رقم طلبك لمراجعة حالته وتفاصيله.</p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-xl bg-white p-6 shadow-md sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <label className="flex-1">
              <span className="mb-1 block text-sm font-medium text-gray-700">رقم الطلب</span>
              <input
                type="text"
                value={orderReference}
                onChange={(event) => setOrderReference(event.target.value)}
                placeholder="مثال: ord-0001"
                autoComplete="off"
                dir="ltr"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-left focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <button
              type="submit"
              disabled={loading || authLoading}
              className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 size={19} className="animate-spin" /> : <Search size={19} />}
              تتبع الطلب
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading && (
            <section className="mt-7 grid gap-4 border-t border-gray-200 pt-6" aria-busy="true" aria-label="جارٍ تحميل حالة الطلب">
              <div className="flex justify-between gap-4">
                <Skeleton className="app-skeleton--title" />
                <Skeleton className="app-skeleton--button" />
              </div>
              <Skeleton className="app-skeleton--line" />
              <Skeleton className="app-skeleton--line" />
              <Skeleton className="app-skeleton--line app-skeleton--short" />
            </section>
          )}

          {order && (
            <section aria-live="polite" className="mt-7 border-t border-gray-200 pt-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-500">رقم الطلب</p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900" dir="ltr">
                    {order.orderNumber}
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
                  {statusLabels[order.orderStatus] || order.orderStatus}
                </span>
              </div>

              <div className="mt-5 flex justify-between border-b border-gray-100 pb-4 text-gray-600">
                <span>الإجمالي</span>
                <span className="font-semibold text-gray-900">{order.totalPrice} جنيه</span>
              </div>

              {order.products?.length > 0 && (
                <ul className="mt-4 space-y-3">
                  {order.products.map((item, index) => (
                    <li key={`${order.orderId}-${index}`} className="flex justify-between gap-4 text-sm">
                      <span className="text-gray-700">
                        {item.product?.title || "منتج"} × {item.quantity}
                        {item.color ? ` — ${getProductColorLabel(item.color)}` : ""}
                        {item.size ? ` — ${item.size}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          هل تحتاج إلى مساعدة؟{" "}
          <Link href="/contact" className="font-medium text-emerald-700 underline">
            تواصل معنا
          </Link>
        </p>
      </section>
    </main>
  );
}
