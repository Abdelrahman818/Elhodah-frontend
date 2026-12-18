"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { endPoints } from "@/config";
import { useMain } from "@/context/MainContext";
import { useUser } from "@/context/UserContext";
import { clearAccessToken } from "@/lib/authToken";
import { getProductPrice } from "@/lib/productPricing.mjs";
import {
  getMarketingConsent,
  subscribeToMarketingConsent,
  trackMetaEvent,
} from "@/lib/metaPixel.mjs";
import { FormLoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const EMPTY_SERVER_CONSENT = () => undefined;

function getCartEventParameters(cart, currentProducts, value) {
  const contents = cart.map((item) => {
    const id = String(item.productId);
    const product = currentProducts[item.productId];
    const price = getProductPrice(product, item.size);
    const content = { id, quantity: Number(item.quantity) };

    if (Number.isFinite(price) && price >= 0) content.item_price = price;
    return content;
  });

  return {
    content_ids: contents.map((content) => content.id),
    content_type: "product",
    contents,
    currency: "EGP",
    num_items: contents.reduce((total, content) => total + content.quantity, 0),
    ...(Number.isFinite(value) ? { value } : {}),
  };
}

export default function CheckoutPage() {
  const { cart, clearCart, cartError, cartLoading } = useMain();
  const { user, accessToken, loading: authLoading } = useUser();
  const marketingConsent = useSyncExternalStore(
    subscribeToMarketingConsent,
    getMarketingConsent,
    EMPTY_SERVER_CONSENT
  );
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    governorate: "",
    notes: "",
  });
  const [rates, setRates] = useState([]);
  const [currentProducts, setCurrentProducts] = useState({});
  const [loadingQuote, setLoadingQuote] = useState(true);
  const [quoteError, setQuoteError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const checkoutRequestId = useRef(null);
  const orderSubmitted = useRef(false);
  const checkoutEventTracked = useRef(false);

  useEffect(() => {
    if (!authLoading && (!user || !accessToken)) {
      router.replace(`/auth/login?redirect=${encodeURIComponent("/checkout/confirm")}`);
    }
  }, [accessToken, authLoading, router, user]);

  useEffect(() => {
    if (
      !authLoading &&
      user &&
      accessToken &&
      !cartLoading &&
      !cartError &&
      !cart.length &&
      !isSubmitting &&
      !orderSubmitted.current
    ) {
      router.replace("/checkout/cart");
    }
  }, [accessToken, authLoading, cart.length, cartError, cartLoading, isSubmitting, router, user]);

  useEffect(() => {
    let active = true;
    const loadQuote = async () => {
      setLoadingQuote(true);
      setQuoteError("");
      try {
        const [ratesResponse, ...productResponses] = await Promise.all([
          fetch(endPoints.shippingRates),
          ...cart.map((item) => fetch(endPoints.getProduct(item.productId))),
        ]);
        const ratesResult = await ratesResponse.json();
        if (!ratesResponse.ok || !ratesResult.successful) {
          throw new Error(ratesResult.msg || "Unable to retrieve delivery fees");
        }
        const productsResult = await Promise.all(productResponses.map(async (response) => {
          const result = await response.json();
          if (!response.ok || !result.successful || !result.data) {
            throw new Error(result.msg || "A cart product is no longer available");
          }
          return result.data;
        }));
        if (active) {
          setRates(Array.isArray(ratesResult.data) ? ratesResult.data : []);
          setCurrentProducts(Object.fromEntries(
            productsResult.map((product) => [String(product._id), product])
          ));
        }
      } catch (error) {
        if (active) setQuoteError(error.message || "Unable to validate your cart");
      } finally {
        if (active) setLoadingQuote(false);
      }
    };
    if (cart.length) loadQuote();
    else setLoadingQuote(false);

    return () => { active = false; };
  }, [cart]);

  const subtotal = useMemo(() => cart.reduce((sum, item) => {
    const product = currentProducts[item.productId];
    const price = getProductPrice(product, item.size);
    return sum + (Number.isFinite(price) ? price * item.quantity : 0);
  }, 0), [cart, currentProducts]);

  const selectedRate = rates.find((rate) => rate.governorate === form.governorate);
  const shippingFee = selectedRate?.fee ?? null;
  const total = shippingFee === null ? null : subtotal + shippingFee;
  const productsUnavailable = cart.some((item) => {
    const product = currentProducts[item.productId];
    return !product || product.stock === false;
  });

  useEffect(() => {
    if (
      checkoutEventTracked.current ||
      cartLoading ||
      loadingQuote ||
      quoteError ||
      !cart.length ||
      productsUnavailable
    ) return;

    if (trackMetaEvent(
      "InitiateCheckout",
      getCartEventParameters(cart, currentProducts, subtotal)
    )) {
      checkoutEventTracked.current = true;
    }
  }, [
    cart,
    cartLoading,
    currentProducts,
    loadingQuote,
    marketingConsent,
    productsUnavailable,
    quoteError,
    subtotal,
  ]);

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (
      isSubmitting ||
      cartLoading ||
      cartError ||
      loadingQuote ||
      quoteError ||
      productsUnavailable ||
      !selectedRate
    ) return;
    if (!cart.length) {
      toast.error("سلة التسوق فارغة");
      return;
    }

    setIsSubmitting(true);
    try {
      if (!user || !accessToken) {
        router.replace(`/auth/login?redirect=${encodeURIComponent("/checkout/confirm")}`);
        return;
      }
      const requestStorageKey = `elhoda-checkout-request-id-${user._id}`;

      if (!checkoutRequestId.current || checkoutRequestId.current.userId !== user._id) {
        const storedRequestId = sessionStorage.getItem(requestStorageKey);
        checkoutRequestId.current = {
          userId: user._id,
          key: storedRequestId || crypto.randomUUID(),
        };
        sessionStorage.setItem(requestStorageKey, checkoutRequestId.current.key);
      }

      const response = await fetch(endPoints.orders, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": checkoutRequestId.current.key,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          address: form.address,
          governorate: form.governorate,
          notes: form.notes,
          products: cart.map((item) => ({
            product: item.productId,
            quantity: item.quantity,
            color: item.color,
            size: item.size,
          })),
        }),
      });
      const result = await response.json();
      if (response.status === 401) clearAccessToken();
      if (!response.ok || !result.successful || !result.data?.orderId) {
        toast.error(result.msg || "فشلت عملية إرسال الطلب");
        return;
      }

      orderSubmitted.current = true;
      trackMetaEvent(
        "Purchase",
        getCartEventParameters(cart, currentProducts, total)
      );
      const clearResult = await clearCart();
      if (!clearResult.successful) {
        console.error("Cart cleanup after successful order failed:", clearResult.msg);
      }
      sessionStorage.removeItem(requestStorageKey);
      checkoutRequestId.current = null;
      const orderReference = result.data.orderNumber || result.data.orderId;
      router.push(`/track?orderId=${encodeURIComponent(orderReference)}`);
    } catch (error) {
      console.error("Submit order error:", error);
      toast.error("حدث خطأ أثناء إرسال الطلب. يمكنك إعادة المحاولة بأمان.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || cartLoading || loadingQuote) {
    return <FormLoadingSkeleton summary />;
  }

  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-10 text-center">إتمام الطلب</h1>

        {cartError && (
          <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {cartError}
          </p>
        )}
        {quoteError && (
          <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {quoteError}
          </p>
        )}
        {!loadingQuote && !quoteError && rates.length === 0 && (
          <p role="status" className="mb-6 rounded-lg bg-amber-50 p-4 text-amber-800">
            لم تُضف رسوم التوصيل بعد. يرجى المحاولة لاحقاً بعد إعدادها من لوحة الإدارة.
          </p>
        )}
        {productsUnavailable && (
          <p role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            يوجد منتج غير متاح حالياً. ارجع إلى السلة لتحديثها.
          </p>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-6">بيانات التوصيل</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="الاسم بالكامل" name="name" value={form.name} onChange={handleChange} />
              <Input label="رقم الموبايل" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              <label className="flex flex-col sm:col-span-2">
                <span className="mb-1 text-sm font-medium text-gray-700">المحافظة / المنطقة</span>
                <select
                  name="governorate"
                  value={form.governorate}
                  onChange={handleChange}
                  required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="">اختر المنطقة</option>
                  {rates.map(({ governorate }) => (
                    <option key={governorate} value={governorate}>
                      {governorate}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="العنوان بالتفصيل"
                name="address"
                value={form.address}
                onChange={handleChange}
                className="sm:col-span-2"
              />
              <label className="flex flex-col sm:col-span-2">
                <span className="mb-1 text-sm font-medium text-gray-700">ملاحظات إضافية (اختياري)</span>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  maxLength={1000}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </label>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 h-fit">
            <h2 className="text-xl font-bold mb-6">ملخص الطلب</h2>
            <div className="space-y-3 mb-5">
              {cart.map((item) => {
                const product = currentProducts[item.productId];
                const unitPrice = product ? getProductPrice(product, item.size) : Number.NaN;
                return (
                  <div key={item.cartId} className="flex justify-between gap-4 text-sm">
                    <span>{product?.title || item.title} × {item.quantity}</span>
                    <span>{Number.isFinite(unitPrice) ? unitPrice * item.quantity : "—"} جنيه</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mb-3 text-gray-600">
              <span>المجموع الفرعي</span>
              <span>{loadingQuote ? "..." : subtotal} جنيه</span>
            </div>
            <div className="flex justify-between mb-3 text-gray-600">
              <span>التوصيل (تقديري)</span>
              <span>{shippingFee === null ? "اختر المنطقة" : `${shippingFee} جنيه`}</span>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              رسوم تقديرية يحددها المتجر لخدمة DHL أو Bosta، وليست تسعيرة مباشرة من شركة الشحن.
            </p>
            <div className="flex justify-between font-bold text-lg border-t pt-4 mb-6">
              <span>الإجمالي عند الاستلام</span>
              <span>{total === null ? "—" : `${total} جنيه`}</span>
            </div>
            <p className="mb-4 text-sm font-medium text-gray-700">طريقة الدفع: الدفع النقدي عند الاستلام</p>
            <button
              type="submit"
              disabled={isSubmitting || loadingQuote || !!quoteError || productsUnavailable || !selectedRate}
              className="w-full bg-emerald-700 text-white py-3 rounded-lg hover:bg-emerald-800 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting || loadingQuote ? <Loader2 className="animate-spin" size={20} /> : "تأكيد الطلب"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function Input({ label, className = "", ...props }) {
  return (
    <label className={`flex flex-col ${className}`}>
      <span className="mb-1 text-sm font-medium text-gray-700">{label}</span>
      <input
        {...props}
        required
        maxLength={props.name === "phone" ? 40 : props.name === "name" ? 120 : 1000}
        className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />
    </label>
  );
}
