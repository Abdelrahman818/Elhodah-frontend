import ProductCard from "@/components/shop/ProductCard";

export default function Featured({ products }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* عنوان القسم */}
      <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
        المنتجات المميزة
      </h2>

      {/* Grid المنتجات */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
