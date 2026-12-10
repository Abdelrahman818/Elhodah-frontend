import { Facebook, Instagram, Music2 } from "lucide-react";

export const socialLinks = [
  {
    name: "Facebook",
    label: "فيسبوك",
    ariaLabel: "تابعنا على فيسبوك",
    href: "https://www.facebook.com/share/1FAUmrVNJh/?mibextid=wwXIfr",
    Icon: Facebook,
    schemaEligible: false,
  },
  {
    name: "Instagram",
    label: "إنستغرام",
    ariaLabel: "تابعنا على إنستغرام",
    handle: "@el.hoda.eg",
    href: "https://www.instagram.com/el.hoda.eg?igsh=MXZ4dHc0aXVnZXl5bw%3D%3D&utm_source=qr",
    Icon: Instagram,
    schemaEligible: true,
  },
  {
    name: "TikTok",
    label: "تيك توك",
    ariaLabel: "تابعنا على تيك توك",
    handle: "@el.hoda.eg",
    href: "https://www.tiktok.com/@el.hoda.eg?_r=1&_t=ZS-9C6hwqOm7Ai",
    Icon: Music2,
    schemaEligible: true,
  },
];
