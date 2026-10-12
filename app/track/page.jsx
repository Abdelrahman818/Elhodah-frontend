import Link from "next/link";

export default function TrackOrderPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-gray-900 text-white py-16 text-center">
        <h1 className="text-4xl font-bold mb-3">Track Your Order</h1>
        <p className="text-gray-300">
          Contact our team with your order reference for a delivery update.
        </p>
      </section>
      <section className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="bg-white p-8 rounded-xl shadow-md">
          <p className="text-gray-700 mb-6">
            To protect customer order details, online lookup by order number is unavailable.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-emerald-700 text-white px-8 py-3 rounded-lg hover:bg-emerald-800"
          >
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
