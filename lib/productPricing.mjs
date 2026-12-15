export function getProductPrice(product, size) {
  const sizePrices = Array.isArray(product?.sizePrices) ? product.sizePrices : [];
  if (sizePrices.length) {
    const selectedSize = size || product.defaultSize || product.size?.[0];
    const sizePrice = sizePrices.find((item) => item.size === selectedSize);
    return sizePrice ? Number(sizePrice.price) : Number.NaN;
  }

  return Number(product?.salePrice ?? product?.price);
}
