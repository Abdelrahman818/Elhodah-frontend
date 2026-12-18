import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Eye,
  Home,
  Mail,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import { createPageMetadata } from "@/lib/seo/metadata.mjs";
import { isIndexableDeployment, siteOrigin } from "@/lib/seo/siteConfig.mjs";

export const metadata = createPageMetadata({
  title: "مركز المساعدة",
  description:
    "دليل عملي للتسوق من الهدى، من تصفح مفروشات السرير وإضافتها إلى السلة حتى إتمام الطلب ومتابعته.",
  canonicalPath: "/help",
  keywords: ["مساعدة التسوق", "كيفية الطلب", "متابعة الطلب", "متجر الهدى"],
  socialImage: "/hero.jpeg",
  siteOrigin,
  indexable: isIndexableDeployment,
});

const orderSteps = [
  {
    Icon: Search,
    title: "ابحث عن المنتج",
    description: "افتح المتجر، واستخدم البحث أو اختر تصنيفاً، ثم افتح بطاقة المنتج.",
  },
  {
    Icon: ShoppingCart,
    title: "اختر وأضف للسلة",
    description: "حدّد اللون والمقاس إذا ظهرا، ثم اضغط «أضف إلى السلة».",
  },
  {
    Icon: MapPin,
    title: "أدخل بيانات التوصيل",
    description: "من السلة اضغط «إتمام الطلب»، ثم أدخل الاسم والهاتف والعنوان والمنطقة.",
  },
  {
    Icon: PackageCheck,
    title: "أكّد وتابع",
    description: "راجع الإجمالي وطريقة الدفع عند الاستلام، ثم أكّد الطلب واحتفظ برقمه للتتبع.",
  },
];

const buttonGuides = [
  {
    Icon: Home,
    title: "الشعار والرئيسية",
    description: "الضغط على الشعار أو «الرئيسية» يعيدك إلى الصفحة الرئيسية.",
  },
  {
    Icon: Store,
    title: "المتجر والتصنيفات",
    description: "زر «تسوق الآن» أو «المتجر» يفتح المنتجات. بطاقات الأقسام في الرئيسية تفتح القسم، وبطاقات المنتجات تفتح تفاصيل المنتج. ابحث بالاسم، اختر تصنيفاً، أو اضغط «تحميل المزيد» لعرض نتائج إضافية.",
  },
  {
    Icon: ShoppingBag,
    title: "أيقونة السلة",
    description: "تفتح سلة حسابك، والرقم بجانبها يوضح عدد أنواع المنتجات الموجودة فيها.",
  },
  {
    Icon: UserRound,
    title: "تسجيل الدخول",
    description: "يسجّل دخولك إلى حساب العميل. السلة والطلبات محفوظة على الحساب، لذلك استخدم الحساب نفسه كل مرة.",
  },
  {
    Icon: UserRoundPlus,
    title: "إنشاء حساب",
    description: "أنشئ حساباً باسمك وبريدك الإلكتروني وكلمة مرور. بعد التسجيل تدخل إلى حسابك تلقائياً.",
  },
  {
    Icon: CircleHelp,
    title: "المزيد ومركز المساعدة",
    description: "زر «المزيد» يفتح روابط الصفحات. زر المساعدة الثابت أسفل الشاشة يفتح هذا الدليل من أي صفحة.",
  },
  {
    Icon: Eye,
    title: "إظهار كلمة المرور",
    description: "زر العين في نموذج الدخول أو التسجيل يبدّل إظهار كلمة المرور وإخفائها.",
  },
  {
    Icon: Mail,
    title: "تواصل معنا",
    description: "افتح صفحة التواصل، املأ الاسم والبريد والموضوع والرسالة، ثم اضغط «إرسال الرسالة». ستظهر رسالة نجاح بعد الإرسال.",
  },
];

function GuideCard({ Icon, title, description, number }) {
  return (
    <li className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {number && (
        <span className="absolute left-4 top-4 grid size-8 place-items-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-800">
          {number}
        </span>
      )}
      <div className="mb-4 grid size-12 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
        <Icon size={23} aria-hidden="true" />
      </div>
      <h3 className="mb-2 text-lg font-bold text-slate-900">{title}</h3>
      <p className="text-sm leading-7 text-slate-600">{description}</p>
    </li>
  );
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="mb-7 max-w-3xl">
      <p className="mb-2 text-sm font-bold text-emerald-800">{eyebrow}</p>
      <h2 id={id} className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 leading-7 text-slate-600">{description}</p>}
    </div>
  );
}

export default function HelpPage() {
  return (
    <>
      <main dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
        <section className="bg-gray-900 px-4 py-14 text-white sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white">
              <ArrowLeft size={17} aria-hidden="true" />
              العودة للرئيسية
            </Link>
            <div className="flex items-start gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-emerald-200">
                <BookOpen size={29} aria-hidden="true" />
              </span>
              <div>
                <p className="mb-2 text-sm font-semibold text-emerald-200">دليل استخدام الهدى</p>
                <h1 className="text-3xl font-bold sm:text-5xl">مركز المساعدة</h1>
                <p className="mt-4 max-w-2xl leading-8 text-gray-300">
                  تعرّف على أزرار الموقع خطوة بخطوة: من اختيار المنتج وحتى استلام الطلب،
                  أو أرسل لنا رسالة إذا احتجت إلى مساعدة إضافية.
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-600">
                ابدأ التسوق <ArrowLeft size={17} aria-hidden="true" />
              </Link>
              <Link href="/checkout/cart" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white transition hover:bg-white/10">
                افتح سلة المشتريات <ShoppingBag size={17} aria-hidden="true" />
              </Link>
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-semibold text-white transition hover:bg-white/10">
                تواصل معنا <Mail size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <nav aria-label="أقسام دليل المساعدة" className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl gap-3 overflow-x-auto px-4 py-4 text-sm">
            <a href="#quick-order" className="shrink-0 rounded-full bg-emerald-50 px-4 py-2 font-semibold text-emerald-900">طريقة الطلب</a>
            <a href="#buttons" className="shrink-0 rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700">دليل الأزرار</a>
            <a href="#cart" className="shrink-0 rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700">السلة والدفع</a>
            <a href="#account" className="shrink-0 rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700">الحساب</a>
            <a href="#tracking" className="shrink-0 rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700">تتبع الطلب</a>
          </div>
        </nav>

        <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:py-16">
          <section id="quick-order" aria-labelledby="quick-order-title">
            <SectionHeading
              id="quick-order-title"
              eyebrow="ابدأ من هنا"
              title="طلبك في أربع خطوات"
              description="تحتاج إلى تسجيل الدخول قبل حفظ المنتجات في السلة أو إرسال الطلب. الدفع المتاح حالياً هو الدفع النقدي عند الاستلام."
            />
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {orderSteps.map((step, index) => (
                <GuideCard key={step.title} {...step} number={index + 1} />
              ))}
            </ol>
          </section>

          <section id="buttons" aria-labelledby="buttons-title">
            <SectionHeading
              id="buttons-title"
              eyebrow="دليل الواجهة"
              title="ما وظيفة الأزرار والروابط؟"
              description="هذا شرح لعناصر التنقل والتسوق والحساب الموجودة حالياً في واجهة المتجر."
            />
            <ul className="grid gap-4 sm:grid-cols-2">
              {buttonGuides.map((item) => (
                <GuideCard key={item.title} {...item} />
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-600">
              <strong className="text-slate-900">روابط أخرى:</strong> «من نحن» يعرّفك بالمتجر،
              وزر «تسوق الآن» فيه يفتح المتجر. «الشروط والأحكام» تعرض سياسة الطلب والاستبدال.
              روابط فيسبوك وإنستغرام في أسفل الصفحة تفتح حسابات المتجر الخارجية.
            </div>
          </section>

          <section id="cart" aria-labelledby="cart-title">
            <SectionHeading
              id="cart-title"
              eyebrow="اختيار المنتجات"
              title="التصفح وإضافة المنتجات للسلة"
              description="المنتجات والتصنيفات المعروضة تأتي من المتجر. استخدم الخيارات المتاحة في صفحة كل منتج قبل إضافته."
            />
            <div className="grid gap-4 md:grid-cols-3">
              <GuideCard
                Icon={Search}
                title="ابحث أو صفِّ النتائج"
                description="من صفحة المتجر اكتب اسم المنتج في خانة البحث؛ تتحدث النتائج تلقائياً. افتح قائمة التصنيف لاختيار قسم معين، واضغط «كل التصنيفات» لإزالة التصفية. استخدم «تحميل المزيد» عند ظهوره."
                number={1}
              />
              <GuideCard
                Icon={ShoppingCart}
                title="اختر تفاصيل المنتج"
                description="افتح بطاقة المنتج لعرض الوصف والسعر. اختر لوناً أو مقاساً إذا كان المنتج يوفر هذه الخيارات. المنتجات غير المتاحة لا يمكن إضافتها."
                number={2}
              />
              <GuideCard
                Icon={CheckCircle2}
                title="أضف أو اشترِ الآن"
                description="«أضف إلى السلة» يحفظ قطعة واحدة في سلتك. «اشتري الآن» يضيفها ثم ينقلك لإتمام الطلب. إذا لم يكن لديك حساب، سجّل الدخول أولاً ثم ارجع للمنتج وأضفه."
                number={3}
              />
            </div>
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-7 text-amber-900">
              إذا لم يظهر لون أو مقاس، فالمنتج لا يطلب اختياراً له. عند ظهور خيارات، يجب اختيارها
              قبل الإضافة. تأكد كذلك من توفر المنتج في المخزون.
            </p>
          </section>

          <section aria-labelledby="checkout-title">
            <SectionHeading
              id="checkout-title"
              eyebrow="إتمام الشراء"
              title="كيف أطلب من سلة المشتريات؟"
              description="اتبع الخطوات التالية لمراجعة المنتجات وإرسال بيانات التوصيل."
            />
            <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
              <ol className="space-y-3">
                {[
                  ["افتح السلة", "من الصفحة الرئيسية اضغط أيقونة حقيبة التسوق، أو اضغط «افتح سلة المشتريات» أعلى هذا الدليل. إذا كانت السلة فارغة، «ابدأ التسوق» يفتح المتجر، و«تسجيل الدخول» يفتح حسابك. عند تعذر تحميل السلة اضغط «إعادة المحاولة»."],
                  ["راجع المنتجات", "اضغط علامة + لزيادة الكمية أو − لتقليلها؛ لا يمكن تقليل الكمية عن قطعة واحدة. زر سلة المهملات يحذف المنتج من السلة، وصورة/اسم المنتج يعيدانك إلى تفاصيله."],
                  ["راجع المجموع", "المجموع الفرعي وعدد القطع ظاهران في الملخص. رسوم التوصيل تضاف بعد اختيار المنطقة في خطوة إتمام الطلب."],
                  ["أكمل البيانات", "اضغط «إتمام الطلب»، ثم اكتب الاسم ورقم الهاتف والعنوان بالتفصيل، واختر المحافظة أو المنطقة من القائمة. الملاحظات الإضافية اختيارية."],
                  ["راجع وأكّد", "تأكد من المنتجات والأسعار ورسوم التوصيل والإجمالي، ثم اضغط «تأكيد الطلب». الدفع يتم نقداً عند الاستلام."],
                ].map(([title, description], index) => (
                  <li key={title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-900">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm leading-7 text-slate-600">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <aside className="h-fit rounded-2xl bg-emerald-950 p-6 text-white">
                <Truck size={30} className="mb-4 text-emerald-200" aria-hidden="true" />
                <h3 className="text-xl font-bold">قبل تأكيد الطلب</h3>
                <ul className="mt-4 space-y-3 text-sm leading-7 text-emerald-50">
                  <li>• المنطقة ورسوم التوصيل يجب أن تكون متاحة في القائمة.</li>
                  <li>• إذا ظهرت رسالة أن منتجاً غير متاح، ارجع إلى السلة وحدّثها.</li>
                  <li>• إذا لم توجد مناطق توصيل، تواصل معنا لاحقاً بعد تحديثها.</li>
                  <li>• بعد نجاح الطلب ستنتقل إلى صفحة التتبع ومعك رقم الطلب.</li>
                </ul>
              </aside>
            </div>
          </section>

          <section id="account" aria-labelledby="account-title">
            <SectionHeading
              id="account-title"
              eyebrow="حساب العميل"
              title="تسجيل الدخول أو إنشاء حساب"
              description="تُحفظ السلة والطلبات في حسابك، ولا يمكن إتمام طلب من دون تسجيل الدخول."
            />
            <div className="grid gap-4 md:grid-cols-2">
              <GuideCard
                Icon={UserRound}
                title="تسجيل الدخول"
                description="من «دخول / إنشاء حساب» اختر تسجيل الدخول، واكتب بريدك الإلكتروني وكلمة المرور، ثم اضغط «تسجيل الدخول». استخدم رابط «إنشاء حساب» إذا لم يكن لديك حساب."
              />
              <GuideCard
                Icon={UserRoundPlus}
                title="إنشاء حساب جديد"
                description="أدخل الاسم والبريد الإلكتروني وكلمة المرور، ثم اضغط «إنشاء الحساب». إذا ظهر زر العين، استخدمه للتأكد من كلمة المرور. رابط «تسجيل الدخول» ينقلك إلى نموذج الدخول، و«العودة إلى المتجر» يعيدك للتسوق."
              />
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              إذا طلب منك الموقع تسجيل الدخول أثناء محاولة الشراء، أكمل الدخول ثم ارجع إلى المنتج
              واختر «أضف إلى السلة» أو «اشتري الآن». تأكد من استخدام الحساب نفسه لعرض سلتك لاحقاً.
            </p>
          </section>

          <section id="tracking" aria-labelledby="tracking-title">
            <SectionHeading
              id="tracking-title"
              eyebrow="بعد إرسال الطلب"
              title="تتبع طلبك والتواصل مع المتجر"
              description="احتفظ برقم الطلب الذي يظهر بعد تأكيده. يمكنك العودة إلى صفحة التتبع من قائمة «المزيد»."
            />
            <div className="grid gap-4 md:grid-cols-2">
              <GuideCard
                Icon={PackageCheck}
                title="تتبع الحالة"
                description="افتح «تتبع الطلب» من قائمة «المزيد» أو من أسفل الصفحة، سجّل الدخول بالحساب الذي أنشأ الطلب، أدخل رقم الطلب كما هو، مثل ord-0001، ثم اضغط «تتبع الطلب». ستظهر الحالة: قيد المراجعة، قيد التوصيل، تم التسليم، أو ملغي، إضافة إلى الإجمالي والمنتجات."
                number={1}
              />
              <GuideCard
                Icon={Mail}
                title="إرسال استفسار"
                description="من «تواصل معنا» اكتب الاسم والبريد والموضوع والرسالة، ثم اضغط «إرسال الرسالة». استخدمها للاستفسار عن الطلب أو التوصيل أو الاستبدال."
                number={2}
              />
            </div>
          </section>

          <section aria-labelledby="faq-title" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <SectionHeading
              id="faq-title"
              eyebrow="إجابات سريعة"
              title="أسئلة شائعة"
            />
            <div className="space-y-3">
              <details className="rounded-xl bg-slate-50 p-4">
                <summary className="cursor-pointer font-semibold">لماذا لا أستطيع إضافة المنتج؟</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">تأكد من تسجيل الدخول، واختيار اللون أو المقاس المطلوب، وأن المنتج متاح حالياً.</p>
              </details>
              <details className="rounded-xl bg-slate-50 p-4">
                <summary className="cursor-pointer font-semibold">هل أستطيع الطلب من دون حساب؟</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">تصفح المنتجات متاح للجميع، لكن حفظ السلة وإرسال الطلب يتطلبان تسجيل الدخول أو إنشاء حساب.</p>
              </details>
              <details className="rounded-xl bg-slate-50 p-4">
                <summary className="cursor-pointer font-semibold">ما طرق الدفع المتاحة؟</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">طريقة الدفع الحالية هي الدفع النقدي عند استلام الطلب.</p>
              </details>
              <details className="rounded-xl bg-slate-50 p-4">
                <summary className="cursor-pointer font-semibold">أين أقرأ شروط الاستبدال؟</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  افتح صفحة{" "}
                  <Link href="/ourTerms" className="font-semibold text-emerald-800 underline">الشروط والأحكام</Link>
                  {" "}لمراجعة سياسة الاستبدال والاسترجاع.
                </p>
              </details>
              <details className="rounded-xl bg-slate-50 p-4">
                <summary className="cursor-pointer font-semibold">كيف أتحكم في إعدادات الخصوصية؟</summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  استخدم زر «إعدادات الخصوصية» الظاهر في الموقع لقبول الخيارات
                  الاختيارية أو اختيار الخدمات الأساسية فقط وسحب الموافقة لاحقاً.
                  راجع{" "}
                  <Link href="/privacy" className="font-semibold text-emerald-800 underline">
                    سياسة الخصوصية
                  </Link>
                  {" "}للتفاصيل.
                </p>
              </details>
            </div>
          </section>

          <section className="rounded-2xl bg-emerald-50 p-6 text-center sm:p-9">
            <h2 className="text-2xl font-bold">ما زلت تحتاج إلى مساعدة؟</h2>
            <p className="mt-2 text-slate-600">أرسل استفسارك وسنساعدك في أقرب وقت.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white transition hover:bg-emerald-900">
              تواصل معنا <ArrowLeft size={17} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
