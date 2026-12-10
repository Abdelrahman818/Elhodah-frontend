"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("Page rendering failed:", error);
  }, [error]);

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12"
    >
      <section
        role="alert"
        className="w-full max-w-xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm"
      >
        <h1 className="text-2xl font-bold text-gray-900">
          تعذر تحميل الصفحة الآن
        </h1>
        <p className="mt-3 leading-7 text-gray-600">
          قد تكون خدمة المتجر غير متاحة مؤقتًا. حاول إعادة تحميل الصفحة بعد
          قليل. إذا كنت قد أرسلت طلبًا، تحقق من حالة الطلب قبل إعادة المحاولة.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
          >
            إعادة المحاولة
          </button>
          <Link
            href="/"
            className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            العودة للرئيسية
          </Link>
        </div>
      </section>
    </main>
  );
}
