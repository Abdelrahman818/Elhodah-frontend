"use client";

import { useRouter } from "next/navigation";

export default function ApiUnavailableNotice() {
  const router = useRouter();

  return (
    <section
      role="alert"
      className="mx-auto my-10 max-w-3xl rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-gray-800"
      dir="rtl"
    >
      <h2 className="text-xl font-bold">المتجر غير متاح مؤقتًا</h2>
      <p className="mt-2 leading-7 text-gray-600">
        تعذر الاتصال بخدمات المتجر الآن. حاول مرة أخرى بعد قليل.
      </p>
      <button
        type="button"
        onClick={() => router.refresh()}
        className="mt-5 rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
      >
        إعادة المحاولة
      </button>
    </section>
  );
}
