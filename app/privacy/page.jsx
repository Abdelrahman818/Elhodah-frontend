import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "سياسة الخصوصية",
  description:
    "تعرف على كيفية جمع واستخدام وحماية بياناتك عند التسوق في متجر الهدى.",
  canonicalPath: "/privacy",
  siteOrigin,
  indexable: isIndexableDeployment,
});

export default function PrivacyPage() {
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
              اضغط زر «إعدادات الخصوصية» الظاهر في الموقع لقبول الخيارات
              الاختيارية أو اختيار الخدمات الأساسية فقط. يتيح لك هذا الإجراء سحب
              موافقتك في أي وقت. عند السحب نتوقف عن إرسال أحداث قياس جديدة، مع
              إمكانية وجود زيارات قبل السحب تم تسجيلها وفق الاختيار السابق.
            </p>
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
