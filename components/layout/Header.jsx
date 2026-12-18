"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CircleHelp,
  FileText,
  Home,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PackageCheck,
  ShoppingBag,
  ShieldCheck,
  Store,
  UserPlus,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useMain } from "@/context/MainContext";
import { useUser } from "@/context/UserContext";

const menuLinks = [
  { href: "/", label: "الرئيسية", Icon: Home },
  { href: "/shop", label: "المتجر", Icon: Store },
  { href: "/about", label: "من نحن", Icon: UsersRound },
  { href: "/contact", label: "تواصل معنا", Icon: Mail },
  { href: "/track", label: "تتبع الطلب", Icon: PackageCheck },
  { href: "/ourTerms", label: "الشروط والأحكام", Icon: FileText },
  { href: "/privacy", label: "سياسة الخصوصية", Icon: ShieldCheck },
  { href: "/help", label: "المساعدة", Icon: CircleHelp },
];

export default function Header({ bg = "" }) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();
  const { cart } = useMain();
  const { user, loading: userLoading, logout } = useUser();

  const handleLogout = async () => {
    setLoggingOut(true);
    setOpen(false);
    await logout();
    router.replace("/auth/login?redirect=%2Fshop");
    router.refresh();
  };

  return (
    <header className={`header ${bg}`}>
      <div className="header-container">

        {/* Logo */}
        <Link href="/" className="logo">
          <Image
            src="/favicon.ico"
            alt="El-Hodah"
            width={120}
            height={60}
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="nav">
          <Link href="/">الرئيسية</Link>
          <Link href="/shop">المتجر</Link>
          <Link href="/about">من نحن</Link>
          <Link href="/contact">تواصل معنا</Link>
        </nav>

        {/* Actions */}
        <div className="actions">
          <Link
            href="/checkout/cart"
            aria-label="سلة المشتريات"
            className="icon-btn relative"
          >
            <ShoppingBag size={22} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-700 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </Link>

          {!userLoading && !user && (
            <Link href="/auth/login?redirect=%2Fshop" className="login-btn">
              دخول / إنشاء حساب
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}

          <div className="more-menu">
            <button
              type="button"
              className={`menu-btn${open ? " is-open" : ""}`}
              aria-label={open ? "إغلاق قائمة المزيد" : "فتح قائمة المزيد"}
              aria-expanded={open}
              aria-controls="header-more-menu"
              onClick={() => setOpen((isOpen) => !isOpen)}
            >
              <span className="menu-btn-icon">
                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </span>
              <span className="menu-btn-label">المزيد</span>
            </button>
            {open && (
              <nav id="header-more-menu" className="mobile-menu" aria-label="المزيد">
                <div className="mobile-menu-links">
                  {user && (
                    <Link
                      href="/account/profile"
                      className="menu-link"
                      onClick={() => setOpen(false)}
                    >
                      <UserRound size={18} aria-hidden="true" />
                      <span>ملفي الشخصي</span>
                      <ArrowLeft size={15} className="menu-link-arrow" aria-hidden="true" />
                    </Link>
                  )}
                  {menuLinks.map(({ href, label, Icon }) => (
                    <Link key={href} href={href} className="menu-link" onClick={() => setOpen(false)}>
                      <Icon size={18} aria-hidden="true" />
                      <span>{label}</span>
                      <ArrowLeft size={15} className="menu-link-arrow" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                {!userLoading && (
                  <div className="mobile-menu-auth">
                    {user ? (
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                      >
                        <LogOut size={17} aria-hidden="true" />
                        {loggingOut ? "جارٍ تسجيل الخروج..." : "تسجيل الخروج"}
                      </button>
                    ) : (
                      <>
                        <Link href="/auth/login" onClick={() => setOpen(false)}>
                          <LogIn size={17} aria-hidden="true" />
                          تسجيل الدخول
                        </Link>
                        <Link href="/auth/register" onClick={() => setOpen(false)}>
                          <UserPlus size={17} aria-hidden="true" />
                          إنشاء حساب
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
