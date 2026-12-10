"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { useUser } from "@/context/UserContext";
import { getFirebaseAuth } from "@/lib/firebase";

function getRedirectPath() {
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (
    redirect === "/shop" ||
    redirect === "/checkout/cart" ||
    redirect === "/checkout/confirm" ||
    redirect === "/track" ||
    /^\/track\?orderId=(?:ord-)?\d+$/i.test(redirect || "")
  ) {
    return redirect;
  }
  return "/checkout/cart";
}

function getFriendlyAuthError(error) {
  const messages = {
    "auth/email-already-in-use": "هذا البريد مسجل بالفعل. سجّل الدخول باستخدامه.",
    "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "auth/invalid-email": "يرجى إدخال بريد إلكتروني صحيح.",
    "auth/account-exists-with-different-credential": "هذا البريد مسجل بطريقة أخرى. سجّل الدخول بالبريد وكلمة المرور أولاً.",
    "auth/operation-not-allowed": "طريقة تسجيل الدخول هذه غير مفعّلة في Firebase.",
    "auth/popup-blocked": "المتصفح منع نافذة Google. اسمح بالنوافذ المنبثقة ثم حاول مرة أخرى.",
    "auth/popup-closed-by-user": "تم إلغاء تسجيل الدخول باستخدام Google.",
    "auth/unauthorized-domain": "هذا النطاق غير مضاف إلى النطاقات المسموح بها في Firebase.",
    "auth/too-many-requests": "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.",
    "auth/weak-password": "استخدم كلمة مرور لا تقل عن 6 أحرف.",
  };
  return messages[error?.code] || error?.message || "تعذر تسجيل الدخول حالياً. حاول مرة أخرى.";
}

export default function CustomerAuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const {
    user,
    accessToken,
    loading: authLoading,
    establishFirebaseSession,
  } = useUser();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verificationUser, setVerificationUser] = useState(null);

  useEffect(() => {
    if (!authLoading && user && accessToken) {
      router.replace(getRedirectPath());
    }
  }, [accessToken, authLoading, router, user]);

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    if (isRegister && !form.name.trim()) {
      toast.error("يرجى إدخال الاسم");
      return;
    }

    setLoading(true);
    try {
      const auth = getFirebaseAuth();
      const credential = isRegister
        ? await createUserWithEmailAndPassword(auth, form.email.trim(), form.password)
        : await signInWithEmailAndPassword(auth, form.email.trim(), form.password);

      if (isRegister) {
        await updateProfile(credential.user, { displayName: form.name.trim() });
      }
      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        setVerificationUser(credential.user);
        toast.success("أرسلنا رابط تأكيد إلى بريدك الإلكتروني");
        return;
      }

      const profile = await establishFirebaseSession(credential.user);
      if (!profile) throw new Error("تعذر تحميل بيانات الحساب");

      toast.success(isRegister ? "تم إنشاء الحساب وتسجيل الدخول بنجاح" : "تم تسجيل الدخول بنجاح");
      router.replace(getRedirectPath());
      router.refresh();
    } catch (error) {
      console.error("Customer authentication failed:", error);
      toast.error(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(getFirebaseAuth(), provider);
      if (!credential.user.emailVerified) {
        throw new Error("تعذر تأكيد البريد الإلكتروني لحساب Google");
      }

      const profile = await establishFirebaseSession(credential.user);
      if (!profile) throw new Error("تعذر تحميل بيانات الحساب");

      toast.success("تم تسجيل الدخول باستخدام Google");
      router.replace(getRedirectPath());
      router.refresh();
    } catch (error) {
      console.error("Google authentication failed:", error);
      toast.error(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verificationUser) return;
    setLoading(true);
    try {
      await sendEmailVerification(verificationUser);
      toast.success("أعدنا إرسال رابط التأكيد");
    } catch (error) {
      toast.error(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifiedEmail = async () => {
    if (!verificationUser) return;
    setLoading(true);
    try {
      await verificationUser.reload();
      if (!verificationUser.emailVerified) {
        throw new Error("لم يتم تأكيد البريد بعد. افتح رابط التأكيد ثم حاول مرة أخرى.");
      }
      const profile = await establishFirebaseSession(verificationUser);
      if (!profile) throw new Error("تعذر تحميل بيانات الحساب");
      toast.success("تم تسجيل الدخول بنجاح");
      router.replace(getRedirectPath());
      router.refresh();
    } catch (error) {
      console.error("Customer authentication failed:", error);
      toast.error(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const nextPath = isRegister ? "/auth/login" : "/auth/register";
  const switchMode = (event) => {
    event.preventDefault();
    const redirect = new URLSearchParams(window.location.search).get("redirect");
    router.push(`${nextPath}${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`);
  };

  return (
    <main dir="rtl" className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">
          {isRegister ? "إنشاء حساب عميل" : "دخول العملاء"}
        </h1>
        <p className="mb-8 text-center text-gray-600">
          {isRegister
            ? "أنشئ حسابك لحفظ سلتك وإتمام طلباتك ومتابعتها."
            : "سجّل الدخول لمتابعة سلتك وطلباتك."}
        </p>

        {verificationUser ? (
          <div className="space-y-4 text-center">
            <p className="text-sm leading-7 text-gray-700">
              أرسلنا رابط تأكيد إلى <strong dir="ltr">{verificationUser.email}</strong>.
              افتح الرابط في بريدك، ثم اضغط على الزر أدناه.
            </p>
            <button
              type="button"
              onClick={handleVerifiedEmail}
              disabled={loading}
              className="w-full rounded-lg bg-emerald-700 py-3 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "جارٍ التحقق..." : "أكدت بريدي الإلكتروني"}
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full rounded-lg border border-emerald-700 py-3 text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              إعادة إرسال رابط التأكيد
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 py-3 font-medium text-gray-800 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleIcon />
              {loading ? "جارٍ التحقق..." : "المتابعة باستخدام Google"}
            </button>

            <div className="my-5 flex items-center gap-3 text-sm text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              <span>أو باستخدام البريد الإلكتروني</span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {isRegister && (
                <Input
                  label="الاسم"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              )}
              <Input
                label="البريد الإلكتروني"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
              <label className="flex flex-col">
                <span className="mb-1 text-sm font-medium text-gray-700">كلمة المرور</span>
                <span className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    minLength={8}
                    maxLength={72}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-12 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    aria-pressed={showPassword}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-500 hover:bg-gray-100"
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                  </button>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-700 py-3 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "جارٍ التحقق..." : isRegister ? "إنشاء الحساب" : "تسجيل الدخول"}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">
          {isRegister ? "لديك حساب بالفعل؟" : "ليس لديك حساب؟"}{" "}
          <Link href={nextPath} onClick={switchMode} className="font-medium text-emerald-700 underline">
            {isRegister ? "تسجيل الدخول" : "إنشاء حساب"}
          </Link>
        </p>
        <Link href="/shop" className="mt-6 block text-center text-sm text-gray-500 underline">
          العودة إلى المتجر
        </Link>
      </section>
    </main>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="flex flex-col">
      <span className="mb-1 text-sm font-medium text-gray-700">{label}</span>
      <input
        {...props}
        required
        className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-5 w-5"
    >
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.5a12 12 0 0 1 0-7v-5.3H5.8a20 20 0 0 0 0 17.6l6.8-5.3Z" />
      <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.2l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  );
}
