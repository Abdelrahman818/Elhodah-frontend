import Footer from "@/components/layout/Footer";

export default function ShopLayout({ children }) {
  return (
    <>
      <div className="bg-gray-50">{children}</div>
      <Footer />
    </>
  );
}
