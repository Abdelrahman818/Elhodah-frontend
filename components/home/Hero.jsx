import Link from "next/link";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-overlay" />

      <div className="hero-content">
        <h1 className="hero-title">راحة تليق بنومك</h1>

        <p className="hero-subtitle">
          لمسة نعومة في كل نومة
        </p>

        <div className="hero-actions">
          <Link href="/shop" className="hero-btn primary">
            تسوق الآن
          </Link>
        </div>
      </div>
    </section>
  );
}
