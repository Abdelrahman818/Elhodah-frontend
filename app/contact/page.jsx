"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { endPoints } from "@/config";
import { contactInfo } from "@/constants/contactInfo";
import { socialLinks } from "@/constants/socialLinks";
import { Mail, Phone } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    try {
      const response = await fetch(endPoints.contact, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          subj: formData.subject,
          msg: formData.message,
          isLoggedIn: false,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.successful) {
        throw new Error(result.msg || "تعذر إرسال الرسالة. حاول مرة أخرى.");
      }

      toast.success("شكراً! سنتواصل معك قريباً");
      setFormData({ fullName: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Contact form submission failed:", error);
      toast.error(error.message || "تعذر إرسال الرسالة. حاول مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gray-900 text-white py-16 text-center">
        <h1 className="text-4xl font-bold mb-3">تواصل معنا</h1>
        <p className="text-gray-300">
          نحن هنا لمساعدتك في أي وقت
        </p>
      </section>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Contact Info */}
        <div>
          <h2 className="mb-3 text-2xl font-bold">تواصل مباشرة</h2>

          <p className="mb-6 leading-7 text-gray-600">
            يمكنك الاتصال بنا أو مراسلتنا عبر البريد الإلكتروني بخصوص المنتجات
            والطلبات.
          </p>

          <div className="mb-8 grid gap-3 sm:grid-cols-2">
            <a
              href={contactInfo.phoneHref}
              aria-label={`اتصل بنا على ${contactInfo.phoneNumber}`}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-gray-700 transition hover:border-emerald-700 hover:text-emerald-800"
            >
              <Phone className="shrink-0 text-emerald-700" size={22} aria-hidden="true" />
              <span>
                <span className="block font-semibold">اتصل بنا</span>
                <bdi dir="ltr" className="block text-sm text-gray-500">
                  {contactInfo.phoneNumber}
                </bdi>
              </span>
            </a>
            <a
              href={contactInfo.emailHref}
              aria-label={`راسلنا على ${contactInfo.email}`}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-gray-700 transition hover:border-emerald-700 hover:text-emerald-800"
            >
              <Mail className="shrink-0 text-emerald-700" size={22} aria-hidden="true" />
              <span>
                <span className="block font-semibold">البريد الإلكتروني</span>
                <bdi dir="ltr" className="block break-all text-sm text-gray-500">
                  {contactInfo.email}
                </bdi>
              </span>
            </a>
          </div>

          <h2 className="mb-3 text-2xl font-bold">تابع الهدى</h2>
          <p className="mb-6 leading-7 text-gray-600">
            تابع جديدنا على منصات التواصل، أو أرسل لنا رسالة من النموذج وسنراجع
            استفسارك.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {socialLinks.map(({ name, label, handle, href, Icon, ariaLabel }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ariaLabel}
                className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-gray-700 transition hover:border-emerald-700 hover:text-emerald-800"
              >
                <Icon className="shrink-0 text-emerald-700" size={22} aria-hidden="true" />
                <span>
                  <span className="block font-semibold">{label}</span>
                  {handle && (
                    <span className="block text-sm text-gray-500">{handle}</span>
                  )}
                </span>
              </a>
            ))}
          </div>

          <p className="mt-6 text-gray-500">
            يمكنك التواصل معنا بخصوص المنتجات والطلبات والتوصيل أو أي استفسار
            آخر.
          </p>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-6">
            أرسل لنا رسالة
          </h2>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input 
              label="الاسم بالكامل" 
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              maxLength={120}
              autoComplete="name"
            />
            <Input 
              label="البريد الإلكتروني" 
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              maxLength={254}
              autoComplete="email"
            />
            <Input
              label="الموضوع"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              maxLength={200}
            />
            <Textarea 
              label="رسالتك"
              name="message"
              value={formData.message}
              onChange={handleChange}
              maxLength={5000}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-700 text-white py-3 rounded-lg hover:bg-emerald-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "جاري الإرسال..." : "إرسال الرسالة"}
            </button>
          </form>
        </div>

      </section>
    </main>
  );
}

function Input({ label, type = "text", name, value, onChange, maxLength, autoComplete }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="mb-1 text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        required
      />
    </div>
  );
}

function Textarea({ label, name, value, onChange, maxLength = 5000 }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="mb-1 text-sm font-medium text-gray-700">
        {label}
      </label>
      <textarea
        id={name}
        rows="4"
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        required
      ></textarea>
    </div>
  );
}
