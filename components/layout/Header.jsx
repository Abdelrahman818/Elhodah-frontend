"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ShoppingBag, Menu } from "lucide-react";
import { useMain } from "@/context/MainContext";

export default function Header({ bg = "" }) {
  const [open, setOpen] = useState(false);
  const { cart } = useMain();

  return (
    <header className={`header ${bg}`}>
      <div className="header-container">

        {/* Logo */}
        <Link href="/" className="logo">
          <Image
            src="/elhoda_logo.png"
            alt="El-Hodah"
            width={120}
            height={60}
            priority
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
            className="icon-btn relative"
          >
            <ShoppingBag size={22} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-700 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </Link>

          <button className="menu-btn" onClick={() => setOpen(!open)}>
            <Menu size={26} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="mobile-menu">
          <Link href="/" onClick={() => setOpen(false)}>الرئيسية</Link>
          <Link href="/shop" onClick={() => setOpen(false)}>المتجر</Link>
          <Link href="/about" onClick={() => setOpen(false)}>من نحن</Link>
          <Link href="/contact" onClick={() => setOpen(false)}>تواصل معنا</Link>
        </div>
      )}
    </header>
  );
}
