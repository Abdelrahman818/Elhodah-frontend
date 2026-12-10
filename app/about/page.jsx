import Image from "next/image";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import {
  isIndexableDeployment,
  siteOrigin,
} from "@/lib/seo/siteConfig.mjs";

const description =
  "قصة الهدى وملاية السرير ذات الاستك المرن: فرش أسهل، أركان أكثر ثباتاً، ونصائح لاختيار المقاس المناسب لمرتبتك.";

export const metadata = createPageMetadata({
  title: "ملاية بتتفرش بسهولة وبتفضل مكانها",
  description,
  canonicalPath: "/about",
  keywords: [
    "ملاية باستك",
    "ملاية سرير",
    "ملايات الهدى",
    "اختيار مقاس الملاية",
  ],
  socialImage: "/about.jpg",
  siteOrigin,
  indexable: isIndexableDeployment,
});

const benefits = [
  {
    title: "ثبات مع الحركة",
    description:
      "الاستك المرن يمسك في أركان المرتبة ويساعد على تقليل خروج الملاية من مكانها أثناء الاستخدام.",
  },
  {
    title: "فرش أسهل",
    description:
      "الاستك بيتمدد وإنت بتركّب الملاية، وده يساعدك تظبط الأركان من غير ما تعيد الفرش من البداية.",
  },
  {
    title: "مرونة مع أشكال المراتب المختلفة",
    description:
      "اختار مقاس الملاية على حسب أبعاد مرتبتك عشان تاخد الشكل والثبات المناسبين، وراجع الخيارات الموجودة في صفحة كل منتج.",
  },
];

const fittingSteps = [
  {
    title: "ابدأ بالقياس",
    description:
      "قِس طول المرتبة وعرضها وارتفاعها، عشان يبقى عندك تصور واضح قبل اختيار مقاس الملاية.",
  },
  {
    title: "راجع تفاصيل المنتج",
    description:
      "المقاسات المتاحة ممكن تختلف من منتج للتاني؛ قارن أبعاد مرتبتك بالمقاسات المكتوبة في صفحة المنتج.",
  },
  {
    title: "ثبّت الأركان",
    description:
      "بعد اختيار المقاس المناسب، مدّ الاستك على أركان المرتبة وراجع إن أطراف الملاية مستقرّة في مكانها.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="bg-gray-900 py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="mb-3 text-sm font-semibold tracking-wide text-emerald-300">
            من نحن
          </p>
          <h1 className="mb-5 text-4xl font-bold md:text-5xl">
            ملاية بتتفرش بسهولة وبتفضل مكانها
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-8 text-gray-300">
            الهدى بدأت من تفصيلة صغيرة بتتكرر كل يوم: تفرش السرير وتظبط الملاية،
            وبعد شوية تلاقي ركن منها فلت وتضطر تظبطه من جديد.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex rounded-full bg-emerald-700 px-8 py-3 font-semibold text-white transition hover:bg-emerald-800"
          >
            تسوّق ملايات الهدى
          </Link>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 md:grid-cols-2 md:gap-12">
          <div className="text-right">
            <h2 className="mb-5 text-3xl font-bold text-gray-900">قصة الهدى</h2>
            <p className="mb-4 leading-8 text-gray-600">
              من هنا قلنا نعمل ملاية تخلي فرش السرير أسهل. صمّمنا ملاية باستك
              مرن يمسك في أركان المرتبة ويساعدها تفضل ثابتة مع الحركة. تشدّها
              على الأركان وقت الفرش، والاستك ياخد شكل المرتبة لما تختار المقاس
              المناسب.
            </p>
            <p className="mb-4 leading-8 text-gray-600">
              الفكرة مش إنك تظبط السرير مرة وخلاص؛ الفكرة إن طريقة الفرش نفسها
              تبقى أبسط. الاستك بيساعد الملاية تمسك في الأركان، واختيار المقاس
              المناسب بيساعدها تاخد شكل المرتبة وتستقر عليها.
            </p>
            <p className="leading-8 text-gray-600">
              عشان كده بنوضح تفاصيل كل منتج والاختيارات المتاحة في صفحته. راجع
              المقاس قبل الطلب، ولو محتاج مساعدة في الاختيار تقدر تزور{" "}
              <Link
                href="/contact"
                className="font-semibold text-emerald-800 underline underline-offset-4"
              >
                صفحة التواصل
              </Link>
              .
            </p>
          </div>
          <div className="relative aspect-[6/5] overflow-hidden rounded-xl bg-gray-100">
            <Image
              src="/about.jpg"
              alt="يد تثبّت طرف الملاية حول المرتبة"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              إيه اللي يفرق في ملايات الهدى؟
            </h2>
            <p className="leading-8 text-gray-600">
              تفصيلة الاستك بتغيّر طريقة تركيب الملاية وتساعد على تثبيت
              الأركان. ودي أهم النقاط اللي تراجعها قبل ما تختار:
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {benefits.map((benefit) => (
              <li
                key={benefit.title}
                className="rounded-xl border border-gray-200 bg-white p-6"
              >
                <h3 className="mb-3 text-xl font-semibold text-gray-900">
                  {benefit.title}
                </h3>
                <p className="leading-7 text-gray-600">{benefit.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 md:grid-cols-2">
          <article>
            <h2 className="mb-5 text-3xl font-bold text-gray-900">
              اختار ملاية على مقاس مرتبتك
            </h2>
            <p className="mb-5 leading-8 text-gray-600">
              المقاس المناسب بيساعد الاستك يمسك في الأركان والملاية تاخد شكل
              المرتبة. قبل ما تطلب، قِس المرتبة وراجع المقاسات والخيارات
              المعروضة في صفحة الملاية نفسها؛ التفاصيل ممكن تختلف حسب المنتج.
            </p>
            <ol className="space-y-4">
              {fittingSteps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-gray-900">{step.title}</h3>
                    <p className="mt-1 leading-7 text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
          <aside className="rounded-xl bg-emerald-50 p-7 md:p-9">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              طريقة فرش الملاية
            </h2>
            <p className="mb-5 leading-8 text-gray-700">
              بعد ما تتأكد من المقاس، افرد الملاية على المرتبة وابدأ بتثبيت
              الاستك على الأركان. لفّ على الأركان واحداً واحداً، وبعدها راجع
              إن الملاية مستقرة ومفرودة بشكل مناسب.
            </p>
            <p className="leading-8 text-gray-700">
              لو حابب تكمل الطلب، افتح صفحة المنتج لمراجعة السعر والخيارات
              المتاحة، أو ارجع إلى{" "}
              <Link
                href="/help"
                className="font-semibold text-emerald-900 underline underline-offset-4"
              >
                مركز المساعدة
              </Link>{" "}
              لمعرفة خطوات الإضافة إلى السلة وإتمام الشراء.
            </p>
          </aside>
        </div>
      </section>

      <section className="bg-gray-50 py-16 md:py-20">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-8 text-center text-3xl font-bold text-gray-900">
            أسئلة عن ملايات الاستك
          </h2>
          <div className="space-y-3">
            <details className="rounded-lg border border-gray-200 bg-white p-5">
              <summary className="cursor-pointer font-semibold text-gray-900">
                إزاي الاستك بيساعد الملاية تفضل مكانها؟
              </summary>
              <p className="mt-3 leading-7 text-gray-600">
                الاستك المرن يمسك في أركان المرتبة ويساعد على تقليل خروج
                الملاية من مكانها مع الحركة. اختيار المقاس المناسب مهم عشان
                الملاية تاخد شكل المرتبة.
              </p>
            </details>
            <details className="rounded-lg border border-gray-200 bg-white p-5">
              <summary className="cursor-pointer font-semibold text-gray-900">
                إزاي أعرف المقاس المناسب؟
              </summary>
              <p className="mt-3 leading-7 text-gray-600">
                قِس أبعاد المرتبة، ثم قارنها بالمقاسات والخيارات المكتوبة في
                صفحة المنتج. لو المقاس مش واضح، تواصل معنا قبل الطلب.
              </p>
            </details>
            <details className="rounded-lg border border-gray-200 bg-white p-5">
              <summary className="cursor-pointer font-semibold text-gray-900">
                هل المقاسات واحدة في كل المنتجات؟
              </summary>
              <p className="mt-3 leading-7 text-gray-600">
                مش بالضرورة؛ المقاسات والاختيارات المتاحة ممكن تختلف حسب
                المنتج. صفحة كل ملاية هي المرجع لتفاصيلها.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="bg-gray-900 py-16 text-center text-white md:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">
            خلي فرش السرير أسهل
          </h2>
          <p className="mb-8 leading-8 text-gray-300">
            راجع المقاس، اختار الملاية المناسبة لمرتبتك، وشوف التفاصيل المتاحة
            لكل منتج في المتجر.
          </p>
          <Link
            href="/shop"
            className="inline-flex rounded-full bg-emerald-700 px-8 py-3 font-semibold text-white transition hover:bg-emerald-800"
          >
            تسوّق ملايات الهدى
          </Link>
        </div>
      </section>
    </main>
  );
}
