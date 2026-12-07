"use client";

import { Facebook, Instagram } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* قسم الروابط */}
        <div>
          <h3 className="text-xl font-semibold mb-4">روابط سريعة</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/" className="hover:text-emerald-600 transition">الرئيسية</Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-emerald-600 transition">المتجر</Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-emerald-600 transition">من نحن</Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-emerald-600 transition">تواصل معنا</Link>
            </li>
            <li>
              <Link href="/ourTerms" className="hover:text-emerald-600 transition">الشروط والأحكام</Link>
            </li>
          </ul>
        </div>

        {/* قسم التواصل الاجتماعي */}
        <div className="text-center md:text-left">
          <h3 className="text-xl font-semibold mb-4">تابعنا</h3>
          <div className="flex justify-center md:justify-start space-x-4">
            <Link href="https://www.facebook.com/share/1FAUmrVNJh/?mibextid=wwXIfr" className="hover:text-emerald-600 transition"><Facebook className="w-6 h-6" /></Link>
            <Link href="https://www.instagram.com/el.hoda.eg?igsh=MXZ4dHc0aXVnZXl5bw%3D%3D&utm_source=qr" className="hover:text-emerald-600 transition"><Instagram className="w-6 h-6" /></Link>
          </div>
        </div>

        {/* حقوق النشر */}
        <div className="text-center md:text-right">
          <h3 className="text-xl font-semibold mb-4">الهدى</h3>
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} جميع الحقوق محفوظة
          </p>
          <p className="text-gray-300 text-sm mt-2">
            مدعوم من <Link className="text-emerald-300" href="https://www.technology-craft.com">Technology Craft</Link>
          </p>
        </div>

      </div>
    </footer>
  );
}
