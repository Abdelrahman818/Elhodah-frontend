export const CART_STORAGE_KEY = "elhoda-cart-v1";

export function readStoredCart(storage) {
  try {
    const stored = storage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];

    let parsed;
    try {
      parsed = JSON.parse(stored);
    } catch (error) {
      console.error("Saved cart data is invalid:", error);
      storage.removeItem(CART_STORAGE_KEY);
      return [];
    }
    if (!Array.isArray(parsed)) {
      storage.removeItem(CART_STORAGE_KEY);
      return [];
    }
    const cart = parsed.slice(0, 50).flatMap((item) => {
      if (
        !item ||
        typeof item.productId !== "string" ||
        item.productId.length === 0 ||
        item.productId.length > 100 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        (item.color != null && (typeof item.color !== "string" || item.color.length > 80)) ||
        (item.size != null && (typeof item.size !== "string" || item.size.length > 80))
      ) {
        return [];
      }

      return [{
        ...item,
        cartId: typeof item.cartId === "string" ? item.cartId : createCartId(item.productId, item.color, item.size),
        color: item.color || null,
        size: item.size || null,
        title: typeof item.title === "string" ? item.title.slice(0, 200) : "Product",
        price: isValidPrice(item.price) ? item.price : 0,
        salePrice: isValidPrice(item.salePrice) ? item.salePrice : null,
        image: typeof item.image === "string" ? item.image : "",
      }];
    });
    writeStoredCart(storage, cart);
    return cart;
  } catch (error) {
    console.error("Unable to read saved cart:", error);
    return [];
  }
}

export function writeStoredCart(storage, cart) {
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Unable to save cart:", error);
  }
}

export function clearStoredCartAfterOrder(storage, response) {
  if (!response?.successful || !response.data?.orderId) return false;
  writeStoredCart(storage, []);
  return true;
}

export function createCartId(productId, color, size) {
  return `${productId}:${color || ""}:${size || ""}`;
}

export function createCartItem(product, quantity, color, size) {
  if (!product?._id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return null;
  }
  return {
    cartId: createCartId(String(product._id), color, size),
    productId: String(product._id),
    quantity,
    color: color || null,
    size: size || null,
    title: typeof product.title === "string" ? product.title : "Product",
    price: isValidPrice(product.price) ? product.price : 0,
    salePrice: isValidPrice(product.salePrice) ? product.salePrice : null,
    image: Array.isArray(product.images) ? product.images[0] || "" : "",
    stock: product.stock !== false,
  };
}

export function reconcileCart(cart, products) {
  const productsById = new Map(products.map((product) => [String(product._id), product]));
  return cart.flatMap((item) => {
    const product = productsById.get(item.productId);
    if (!product) return [];
    return [{
      ...item,
      title: product.title || item.title,
      price: isValidPrice(product.price) ? product.price : item.price,
      salePrice: isValidPrice(product.salePrice) ? product.salePrice : null,
      image: Array.isArray(product.images) ? product.images[0] || "" : "",
      stock: product.stock !== false,
    }];
  });
}

function isValidPrice(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
