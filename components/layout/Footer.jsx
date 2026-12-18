"use client";

import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { contactInfo } from "@/constants/contactInfo";
import { socialLinks } from "@/constants/socialLinks";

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
              <li><Link href="/help">مركز المساعدة</Link></li>
              <li><Link href="/track">تتبع الطلب</Link></li>
              <li><Link href="/ourTerms">الشروط والأحكام</Link></li>
              <li><Link href="/privacy">سياسة الخصوصية</Link></li>
            </ul>
          </nav>

          <section className="site-footer__social" aria-labelledby="footer-contact">
            <h3 id="footer-contact">تواصل معنا</h3>
            <div className="site-footer__contact-links">
              <a href={contactInfo.phoneHref} aria-label={`اتصل بنا على ${contactInfo.phoneNumber}`}>
                <Phone size={16} aria-hidden="true" />
                <bdi dir="ltr">{contactInfo.phoneNumber}</bdi>
              </a>
              <a href={contactInfo.emailHref} aria-label={`راسلنا على ${contactInfo.email}`}>
                <Mail size={16} aria-hidden="true" />
                <bdi dir="ltr">{contactInfo.email}</bdi>
              </a>
            </div>
            <h3 id="footer-social" className="site-footer__follow-heading">تابعنا</h3>
            <div className="site-footer__social-links">
              {socialLinks.map(({ name, href, ariaLabel, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ariaLabel}
                >
                  <Icon size={20} aria-hidden="true" />
                </a>
              ))}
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
