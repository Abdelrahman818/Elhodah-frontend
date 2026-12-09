"use client";

import { Facebook, Instagram } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <h2>الهدى</h2>
          </div>

          <nav className="site-footer__links" aria-label="روابط سريعة">
            <h3>روابط سريعة</h3>
            <ul>
              <li><Link href="/">الرئيسية</Link></li>
              <li><Link href="/shop">المتجر</Link></li>
              <li><Link href="/about">من نحن</Link></li>
              <li><Link href="/contact">تواصل معنا</Link></li>
              <li><Link href="/ourTerms">الشروط والأحكام</Link></li>
            </ul>
          </nav>

          <section className="site-footer__social" aria-labelledby="footer-social">
            <h3 id="footer-social">تابعنا</h3>
            <div className="site-footer__social-links">
              <Link
                href="https://www.facebook.com/share/1FAUmrVNJh/?mibextid=wwXIfr"
                aria-label="تابعنا على فيسبوك"
              >
                <Facebook size={20} aria-hidden="true" />
              </Link>
              <Link
                href="https://www.instagram.com/el.hoda.eg?igsh=MXZ4dHc0aXVnZXl5bw%3D%3D&utm_source=qr"
                aria-label="تابعنا على إنستغرام"
              >
                <Instagram size={20} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} جميع الحقوق محفوظة للهدى</p>
          <p>
            مدعوم من{" "}
            <Link href="https://www.technology-craft.com">Technology Craft</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
