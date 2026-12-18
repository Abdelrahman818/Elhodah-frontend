"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  getMarketingConsent,
  revokeMetaPixel,
  saveMarketingConsent,
  subscribeToMarketingConsent,
} from "@/lib/metaPixel.mjs";

const EMPTY_SERVER_CONSENT = () => undefined;

export default function PrivacyPage() {
  const consent = useSyncExternalStore(
    subscribeToMarketingConsent,
    getMarketingConsent,
    EMPTY_SERVER_CONSENT
  );

  const withdrawConsent = () => {
    if (!saveMarketingConsent("denied")) return;
    revokeMetaPixel();
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-gray-900 py-16 text-center text-white">
        <h1 className="mb-3 text-4xl font-bold">سياسة الخصوصية</h1>
        <p className="text-gray-300">
          شرح واضح لكيفية التعامل مع بياناتك داخل متجر الهدى
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="space-y-8 rounded-xl bg-white p-8 shadow-md">
          <div>
            <h2 className="mb-3 text-2xl font-bold">البيانات التي نستخدمها</h2>
            <p className="leading-relaxed text-gray-600">
              قد نستخدم بيانات الحساب مثل الاسم ورقم الهاتف والبريد الإلكتروني،
              وبيانات الطلب والعنوان، ومعلومات التواصل التي ترسلها لنا. نستخدمها
              لتسجيل الحساب وتنفيذ الطلبات والدعم والتوصيل والتحقق من العمليات.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">خيارات الاستخدام والتحليل</h2>
            <p className="leading-relaxed text-gray-600">
              لا يتم تفعيل أدوات القياس الإعلانية الاختيارية قبل موافقتك. عند
              الموافقة، قد تُستخدم بيانات زيارات وتفاعلات الموقع لتحسين الحملات
              وقياس أداء العروض، وتشمل أدوات التحليل Meta Pixel المرتبط بحسابنا.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">ملفات التخزين المحلية</h2>
            <p className="leading-relaxed text-gray-600">
              قد يخزن المتصفح معرفات جلسة أو تفضيلات ضرورية لتشغيل السلة والحساب،
              وتُحفظ موافقتك على خيارات القياس الاختيارية في المتصفح حتى تتمكن من
              تغييرها لاحقاً دون إعادة الاختيار في كل زيارة.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">إدارة موافقتك</h2>
            <p className="leading-relaxed text-gray-600">
              يمكنك قبول أو رفض الخيارات الاختيارية من الرسالة الظاهرة عند
              زيارتك للموقع. يمكنك سحب الموافقة في أي وقت من هذا القسم. عند
              السحب نتوقف عن إرسال أحداث قياس جديدة، مع إمكانية وجود زيارات قبل
              السحب تم تسجيلها وفق الاختيار السابق.
            </p>
            <button
              type="button"
              onClick={withdrawConsent}
              disabled={consent !== "granted"}
              className="mt-4 rounded-lg border border-emerald-800 px-5 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {consent === "granted"
                ? "سحب الموافقة على القياس"
                : consent === "denied"
                  ? "تم رفض الخيارات الاختيارية"
                  : "لم يتم تحديد الاختيار بعد"}
            </button>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold">الحذف والطلبات المرتبطة بالبيانات</h2>
            <p className="leading-relaxed text-gray-600">
              لتعديل بيانات حسابك أو حذف الحساب أو الاستفسار عن بياناتك، تواصل
              معنا عبر{" "}
              <Link
                href="/contact"
                className="font-medium text-emerald-800 underline underline-offset-4"
              >
                صفحة التواصل
              </Link>
              أو راجع{" "}
              <Link
                href="/ourTerms"
                className="font-medium text-emerald-800 underline underline-offset-4"
              >
                الشروط والأحكام
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
