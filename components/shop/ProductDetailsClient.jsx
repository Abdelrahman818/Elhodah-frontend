"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ShoppingCart, Loader2 } from "lucide-react";
import { useMain } from "@/context/MainContext";
import { toast } from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import { CATALOG_IMAGE_FALLBACK, getImageUrl } from "@/lib/imageUrl";
import { getProductPrice } from "@/lib/productPricing.mjs";
import {
  getProductColorLabel,
  getProductColorValue,
} from "@/lib/productColor.mjs";
import {
  getMarketingConsent,
  subscribeToMarketingConsent,
  trackMetaEvent,
} from "@/lib/metaPixel.mjs";

const EMPTY_SERVER_CONSENT = () => undefined;

function RollingPrice({ price }) {
  const formattedPrice = Number.isFinite(price)
    ? new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(price)
    : "—";

  return (
    <div
      className="mb-6 text-2xl font-bold text-emerald-700"
      aria-live="polite"
      aria-label={`${formattedPrice} جنيه`}
    >
      <span dir="ltr" className="inline-flex tabular-nums">
        {formattedPrice.split("").map((character, index) => (
          /\d/.test(character) ? (
            <span
              key={index}
              aria-hidden="true"
              className="inline-block h-[1em] overflow-hidden align-bottom"
            >
              <span
                className="flex flex-col transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{ transform: `translateY(-${Number(character)}em)` }}
              >
                {"0123456789".split("").map((digit) => (
                  <span key={digit} className="h-[1em] leading-[1em]">{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={index} aria-hidden="true">{character}</span>
          )
        ))}
      </span>
      <span className="ms-2">جنيه</span>
    </div>
  );
}

function getProductEventParameters(product, quantity, size) {
  const id = String(product._id);
  const price = getProductPrice(product, size);
  const content = { id, quantity };
  const parameters = {
    content_ids: [id],
    content_type: "product",
    currency: "EGP",
    contents: [content],
    num_items: quantity,
  };

  if (Number.isFinite(price) && price >= 0) {
    content.item_price = price;
    parameters.value = price * quantity;
  }
  if (product.title) parameters.content_name = product.title;
  if (typeof product.category === "string") {
    parameters.content_category = product.category;
  }

  return parameters;
}

export default function ProductDetailsClient({ product }) {
  const productImages = Array.isArray(product.images)
    ? product.images
        .map((image) => getImageUrl(image, 1200))
        .filter(Boolean)
    : [];
  const thumbnailImages = Array.isArray(product.images)
    ? product.images
        .map((image) => getImageUrl(image, 240))
        .filter(Boolean)
    : [];
  const imageCount = thumbnailImages.length;
  const router = useRouter();
  const { addToCart } = useMain();
  const { user } = useUser();
  const marketingConsent = useSyncExternalStore(
    subscribeToMarketingConsent,
    getMarketingConsent,
    EMPTY_SERVER_CONSENT
  );
  const lastViewedProduct = useRef(null);
  const carouselPointerStart = useRef(null);
  const didSwipeCarousel = useRef(false);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [selectedVirtualIndex, setSelectedVirtualIndex] = useState(imageCount);
  const [isCarouselTransitionEnabled, setIsCarouselTransitionEnabled] = useState(true);
  const [selectedSize, setSelectedSize] = useState(
    product.defaultSize || (product.size?.length === 1 ? product.size[0] : "")
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.length === 1 ? product.colors[0] : ""
  );
  const selectedImageIndex = imageCount
    ? ((selectedVirtualIndex % imageCount) + imageCount) % imageCount
    : 0;
  const loopedThumbnailImages = imageCount > 1
    ? Array.from({ length: imageCount * 3 }, (_, index) => thumbnailImages[index % imageCount])
    : thumbnailImages;

  useEffect(() => {
    setSelectedVirtualIndex(imageCount);
    setIsCarouselTransitionEnabled(true);
  }, [product._id, imageCount]);

  useEffect(() => {
    const productId = String(product._id || "");
    if (!productId || lastViewedProduct.current === productId) return;

    if (trackMetaEvent("ViewContent", getProductEventParameters(
      product,
      1,
      product.defaultSize || product.size?.[0]
    ))) {
      lastViewedProduct.current = productId;
    }
  }, [marketingConsent, product]);

  const handleCarouselTransitionEnd = (event) => {
    if (event.propertyName !== "transform" || imageCount < 2) return;
    if (selectedVirtualIndex >= imageCount && selectedVirtualIndex < imageCount * 2) {
      return;
    }

    setIsCarouselTransitionEnabled(false);
    const centeredIndex = ((selectedVirtualIndex % imageCount) + imageCount) % imageCount;
    setSelectedVirtualIndex(imageCount + centeredIndex);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setIsCarouselTransitionEnabled(true));
    });
  };

  const handleCarouselPointerDown = (event) => {
    carouselPointerStart.current = event.clientX;
  };

  const handleCarouselPointerUp = (event) => {
    if (carouselPointerStart.current === null) return;

    const distance = event.clientX - carouselPointerStart.current;
    carouselPointerStart.current = null;
    if (Math.abs(distance) < 30) return;

    didSwipeCarousel.current = true;
    const steps = Math.max(1, Math.round(Math.abs(distance) / 92)) % imageCount;
    setSelectedVirtualIndex((index) => index + (distance < 0 ? steps : -steps));
    window.setTimeout(() => {
      didSwipeCarousel.current = false;
    }, 0);
  };

  const handleCarouselClickCapture = (event) => {
    if (!didSwipeCarousel.current) return;
    didSwipeCarousel.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push(`/auth/login?redirect=${encodeURIComponent("/checkout/cart")}`);
      return;
    }
    if (product.colors?.length > 0 && !selectedColor) {
      toast.error("يرجى اختيار اللون");
      return;
    }

    if (product.size?.length > 0 && !selectedSize) {
      toast.error("يرجى اختيار المقاس");
      return;
    }

    setIsCartLoading(true);
    try {
      const res = await addToCart(product._id, 1, selectedColor, selectedSize);
      if (res.successful) {
        trackMetaEvent("AddToCart", getProductEventParameters(product, 1, selectedSize));
        toast.success("تمت الإضافة إلى السلة بنجاح");
      } else {
        toast.error(res.msg || "فشلت عملية الإضافة");
      }
    } catch {
      toast.error("حدث خطأ ما");
    } finally {
      setIsCartLoading(false);
    }
  };

  const [isBuyNowLoading, setIsBuyNowLoading] = useState(false);

  const handleBuyNow = async () => {
    if (!user) {
      router.push(`/auth/login?redirect=${encodeURIComponent("/checkout/confirm")}`);
      return;
    }
    if (product.colors?.length > 0 && !selectedColor) {
      toast.error("يرجى اختيار اللون");
      return;
    }

    if (product.size?.length > 0 && !selectedSize) {
      toast.error("يرجى اختيار المقاس");
      return;
    }

    setIsBuyNowLoading(true);
    try {
      const res = await addToCart(product._id, 1, selectedColor, selectedSize);
      if (res.successful) {
        trackMetaEvent("AddToCart", getProductEventParameters(product, 1, selectedSize));
        toast.success("تمت الإضافة، جاري التحويل لإتمام الطلب...");
        router.push("/checkout/confirm");
      } else {
        toast.error(res.msg || "فشلت عملية الإضافة");
      }
    } catch {
      toast.error("حدث خطأ ما");
    } finally {
      setIsBuyNowLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 mb-6">
        <nav className="text-sm flex items-center gap-2 text-gray-500">
          <Link href="/" className="hover:text-emerald-700 transition">الرئيسية</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-emerald-700 transition">المتجر</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.title}</span>
        </nav>
      </div>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12">

        {/* Product image gallery */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-white shadow-md">
            <Image
              src={productImages[selectedImageIndex] || productImages[0] || CATALOG_IMAGE_FALLBACK}
              alt={productImages.length ? product.title : ""}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized
              className="object-contain"
            />
          </div>
          {thumbnailImages.length > 1 && (
            <div className="relative h-20 w-full overflow-hidden" role="group" aria-label="صور المنتج" dir="ltr">
              <div
                className="absolute inset-0 overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing select-none"
                onPointerDown={handleCarouselPointerDown}
                onPointerUp={handleCarouselPointerUp}
                onPointerCancel={() => { carouselPointerStart.current = null; }}
                onClickCapture={handleCarouselClickCapture}
              >
                <div
                  onTransitionEnd={handleCarouselTransitionEnd}
                  className={`absolute inset-y-0 left-1/2 flex items-center gap-3 will-change-transform ${
                    isCarouselTransitionEnabled
                      ? "transition-transform duration-300 ease-out"
                      : "transition-none"
                  }`}
                  style={{
                    transform: `translateX(-${selectedVirtualIndex * 92 + 40}px)`,
                  }}
                >
                  {loopedThumbnailImages.map((image, virtualIndex) => (
                    <button
                      type="button"
                      key={virtualIndex}
                      onClick={() => setSelectedVirtualIndex(virtualIndex)}
                      aria-label={`عرض الصورة ${(virtualIndex % imageCount) + 1} من ${imageCount}`}
                      aria-pressed={selectedVirtualIndex === virtualIndex}
                      aria-hidden={Math.abs(virtualIndex - selectedVirtualIndex) > 3}
                      tabIndex={Math.abs(virtualIndex - selectedVirtualIndex) > 3 ? -1 : 0}
                      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                        selectedVirtualIndex === virtualIndex
                          ? "border-emerald-700"
                          : "border-gray-200 hover:border-emerald-400"
                      }`}
                    >
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="80px"
                        unoptimized
                        className="object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <span className="text-sm text-gray-500 mb-2">
            {product.category}
          </span>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            {product.title}
          </h1>

          <p className="text-gray-600 mb-6 leading-relaxed">
            {product.desc}
          </p>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                اختر اللون:
                {selectedColor && (
                  <span className="font-normal text-gray-500">
                    {" "}{getProductColorLabel(selectedColor)}
                  </span>
                )}
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    aria-label={`اختر اللون ${getProductColorLabel(color)}`}
                    aria-pressed={selectedColor === color}
                    title={getProductColorLabel(color)}
                    style={{ backgroundColor: getProductColorValue(color) }}
                    className={`h-9 w-9 rounded-full border shadow-sm transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      selectedColor === color
                        ? "ring-2 ring-emerald-700 ring-offset-2"
                        : "border-gray-300"
                    }`}
                  >
                    <span className="sr-only">{getProductColorLabel(color)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.size && product.size.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">اختر المقاس:</h3>
              <div className="flex flex-wrap gap-3">
                {product.size.map((size) => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[50px] h-10 flex items-center justify-center rounded-lg border transition ${selectedSize === size
                      ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <RollingPrice
            price={getProductPrice(product, selectedSize || product.defaultSize)}
          />

          {/* Actions */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={isCartLoading || isBuyNowLoading || product.stock === false}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-emerald-700 text-emerald-700 font-semibold py-3 rounded-lg hover:bg-emerald-50 transition disabled:opacity-50"
              title={(!selectedColor && product.colors?.length > 0) || (!selectedSize && product.size?.length > 0) ? "يرجى اختيار المقاس واللون" : ""}
            >
              {isCartLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <ShoppingCart size={20} />
                  أضف إلى السلة
                </>
              )}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isCartLoading || isBuyNowLoading || product.stock === false}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-700 text-white font-semibold py-3 rounded-lg hover:bg-emerald-800 transition disabled:opacity-50"
              title={(!selectedColor && product.colors?.length > 0) || (!selectedSize && product.size?.length > 0) ? "يرجى اختيار المقاس واللون" : ""}
            >
              {isBuyNowLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  اشتري الآن
                </>
              )}
            </button>

          </div>
          {product.stock === false && (
            <p className="text-red-600 font-medium mb-6">هذا المنتج غير متاح حالياً</p>
          )}

          <p className="text-sm text-gray-600">
            راجع{" "}
            <Link
              href="/ourTerms"
              className="font-medium text-emerald-800 underline underline-offset-4"
            >
              الشروط والأحكام
            </Link>{" "}
            لمعرفة تفاصيل الطلب والاستبدال.
          </p>
        </div>
      </div>
    </main>
  );
}
