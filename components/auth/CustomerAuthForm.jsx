"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/firebaseConfig";
import { endPoints } from "@/config";
import { useUser } from "@/context/UserContext";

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
    "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    "auth/user-not-found": "لم نعثر على حساب بهذا البريد الإلكتروني.",
    "auth/wrong-password": "كلمة المرور غير صحيحة.",
    "auth/invalid-email": "يرجى إدخال عنوان بريد إلكتروني صحيح.",
    "auth/email-already-in-use": "هذا البريد الإلكتروني مسجل بالفعل.",
    "auth/weak-password": "اختر كلمة مرور لا تقل عن 6 أحرف.",
    "auth/too-many-requests": "محاولات كثيرة. يرجى الانتظار قليلاً ثم المحاولة مجدداً.",
    "auth/network-request-failed": "تعذر الاتصال بالخدمة. تحقق من اتصال الإنترنت.",
    "auth/popup-closed-by-user": "تم إغلاق نافذة تسجيل الدخول قبل اكتمال العملية.",
    "auth/popup-blocked": "تعذر فتح نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة ثم حاول مجدداً.",
    "auth/operation-not-allowed": "تسجيل الدخول عبر Google غير مفعّل لهذا المشروع. يرجى تفعيله من إعدادات Firebase Authentication.",
    "auth/unauthorized-domain": "هذا النطاق غير مصرح به لتسجيل الدخول. أضف localhost إلى النطاقات المصرح بها في Firebase Authentication.",
    "auth/account-exists-with-different-credential": "هذا البريد مرتبط بطريقة تسجيل دخول أخرى. استخدم طريقة الدخول التي سجلت بها سابقاً.",
  };
  return messages[error?.code] || error?.message || "تعذر تسجيل الدخول حالياً. حاول مرة أخرى.";
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.8Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8l6.8-5.2Z" />
      <path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  );
}

export default function CustomerAuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { user, firebaseToken, loading: authLoading, refreshUser } = useUser();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user && firebaseToken) {
      router.replace(getRedirectPath());
    }
  }, [authLoading, firebaseToken, router, user]);

  const completeSignIn = async (firebaseUser) => {
    try {
      const token = await firebaseUser.getIdToken(true);
      const response = await fetch(endPoints.sync, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok || !result.successful) {
        throw new Error(result.msg || "تعذر إعداد الحساب");
      }

      const profile = await refreshUser(token);
      if (!profile) {
        throw new Error("تعذر تحميل بيانات الحساب");
      }
    } catch (error) {
      await signOut(auth);
      throw error;
    }

    toast.success(isRegister ? "تم إنشاء الحساب وتسجيل الدخول بنجاح" : "تم تسجيل الدخول بنجاح");
    router.replace(getRedirectPath());
    router.refresh();
  };

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    if (isRegister && !form.name.trim()) {
      toast.error("يرجى إدخال الاسم");
      return;
    }

    setLoading(true);
    let credential;
    try {
      if (isRegister) {
        credential = await createUserWithEmailAndPassword(auth, form.email, form.password);
        await updateProfile(credential.user, { displayName: form.name.trim() });
      } else {
        credential = await signInWithEmailAndPassword(auth, form.email, form.password);
      }
      await completeSignIn(credential.user);
    } catch (error) {
      if (credential?.user && auth.currentUser?.uid === credential.user.uid) {
        await signOut(auth);
      }
      console.error("Customer authentication failed:", error);
      toast.error(getFriendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      await completeSignIn(credential.user);
    } catch (error) {
      console.error("Customer Google authentication failed:", error);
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
                minLength={6}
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

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="mt-4 inline-flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 py-3 text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GoogleMark />
          المتابعة عبر Google
        </button>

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
