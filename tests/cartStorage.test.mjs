import test from "node:test";
import assert from "node:assert/strict";
import {
  CART_STORAGE_KEY,
  clearStoredCartAfterOrder,
  createCartItem,
  readStoredCart,
  reconcileCart,
  writeStoredCart,
} from "../lib/cartStorage.mjs";

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key, next) => { value = next; },
    removeItem: () => { value = null; },
    get value() { return value; },
  };
}

test("persists and restores valid cart items", () => {
  const storage = memoryStorage();
  const item = createCartItem({
    _id: "product-1",
    title: "Bedsheet",
    price: 300,
    salePrice: 250,
    images: ["image.jpg"],
  }, 2, "Blue", "King");

  writeStoredCart(storage, [item]);

  assert.equal(CART_STORAGE_KEY, "elhoda-cart-v1");
  assert.deepEqual(readStoredCart(storage), [item]);
});

test("drops malformed and out-of-range saved cart entries", () => {
  const storage = memoryStorage(JSON.stringify([
    { productId: "valid", quantity: 1 },
    { productId: "invalid-quantity", quantity: 100 },
    { productId: 12, quantity: 1 },
    null,
  ]));

  assert.deepEqual(readStoredCart(storage).map(({ productId }) => productId), ["valid"]);
});

test("clears unreadable saved cart data", () => {
  const storage = memoryStorage("{invalid");
  assert.deepEqual(readStoredCart(storage), []);
  assert.equal(storage.value, null);
});

test("removes products no longer returned by the public catalog and refreshes saved prices", () => {
  const saved = createCartItem({
    _id: "product-1",
    title: "Old title",
    price: 300,
  }, 1);
  const current = reconcileCart([saved], [{
    _id: "product-1",
    title: "Current title",
    price: 325,
    salePrice: 300,
    images: ["new.jpg"],
    stock: true,
  }]);

  assert.equal(current[0].title, "Current title");
  assert.equal(current[0].price, 325);
  assert.equal(current[0].salePrice, 300);
  assert.equal(reconcileCart([saved], []).length, 0);
});

test("clears the cart only after the API confirms an order reference", () => {
  const storage = memoryStorage(JSON.stringify([{ productId: "product-1", quantity: 1 }]));

  assert.equal(clearStoredCartAfterOrder(storage, { successful: false }), false);
  assert.equal(JSON.parse(storage.value).length, 1);
  assert.equal(clearStoredCartAfterOrder(storage, {
    successful: true,
    data: { orderId: 123 },
  }), true);
  assert.deepEqual(JSON.parse(storage.value), []);
});
