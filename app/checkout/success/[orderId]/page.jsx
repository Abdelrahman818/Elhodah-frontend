"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

export default function CheckoutSuccessPage() {
  const { orderId } = useParams();

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-16">
      <section className="max-w-xl w-full bg-white rounded-xl shadow-md p-8 text-center">
        <div className="text-emerald-700 text-5xl mb-4" aria-hidden="true">✓</div>
        <h1 className="text-3xl font-bold mb-3">تم استلام طلبك بنجاح</h1>
        <p className="text-gray-700 mb-3">
          رقم الطلب: <strong dir="ltr">#{orderId}</strong>
        </p>
        <p className="text-gray-600 mb-7">سيتم الدفع نقداً عند الاستلام.</p>
        <Link href="/shop" className="inline-block bg-emerald-700 text-white px-8 py-3 rounded-lg hover:bg-emerald-800">
          متابعة التسوق
        </Link>
      </section>
    </main>
  );
}
