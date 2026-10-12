'use client';

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { endPoints } from "@/config";
import {
  addDemoFav,
  fetchDemoProducts,
  getDemoFavs,
  isDemoMode,
  removeDemoFav,
} from "@/lib/demoMode";
import {
  createCartItem,
  readStoredCart,
  reconcileCart,
  writeStoredCart,
} from "@/lib/cartStorage.mjs";

const MainContext = createContext(undefined);

export const MainProvider = ({ children }) => {
  const [value, setValue] = useState({
    products: [],
    loading: true,
    error: null,
    favs: [],
    favLoading: false,
    cart: [],
    cartLoading: false,
  });

  const getProducts = async () => {
    try {
      setValue((prev) => ({ ...prev, loading: true }));
      if (isDemoMode) {
        const products = await fetchDemoProducts();
        setValue((prev) => {
          const cart = reconcileCart(prev.cart, products);
          writeStoredCart(window.localStorage, cart);
          return {
            ...prev,
            products,
            cart,
            loading: false,
            error: null,
          };
        });
        return;
      }

      const res = await fetch(endPoints.products);

      if (!res.ok) {
        throw new Error("Failed to fetch products");
      }

      const json = await res.json();
      const products = Array.isArray(json.data) ? json.data : [];
      setValue((prev) => {
        const cart = reconcileCart(prev.cart, products);
        writeStoredCart(window.localStorage, cart);
        return {
          ...prev,
          products,
          cart,
          loading: false,
          error: null,
        };
      });
    } catch (error) {
      console.error("Failed to fetch products:", error.message);
      setValue((prev) => ({
        ...prev,
        loading: false,
        error: error.message
      }));
    }
  };

  const getUserFavs = useCallback(async () => {
    try {
      setValue((prev) => ({ ...prev, favLoading: true }));
      if (isDemoMode) {
        const favs = await getDemoFavs();
        setValue((prev) => ({
          ...prev,
          favs,
          favLoading: false,
        }));
        return;
      }

      const res = await fetch(`${endPoints.fav}/user`, {
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error("Failed to fetch favorites");
      }

      const json = await res.json();
      setValue((prev) => ({
        ...prev,
        favs: json.data || [],
        favLoading: false,
      }));
    } catch (error) {
      console.error("Failed to fetch favorites:", error.message);
      setValue((prev) => ({
        ...prev,
        favLoading: false,
      }));
    }
  }, []);

  const addToFav = async (productId) => {
    try {
      if (isDemoMode) {
        const favs = await addDemoFav(productId);
        setValue((prev) => ({ ...prev, favs }));
        return { successful: true };
      }

      const res = await fetch(`${endPoints.fav}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ productId }),
      });

      if (!res.ok) {
        throw new Error("Failed to add to favorites");
      }

      const json = await res.json();
      if (json.successful) {
        // Refresh favs
        await getUserFavs();
      }
      return json;
    } catch (error) {
      console.error("Failed to add to favorites:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const removeFromFav = async (productId) => {
    try {
      if (isDemoMode) {
        const favs = await removeDemoFav(productId);
        setValue((prev) => ({ ...prev, favs }));
        return { successful: true };
      }

      const res = await fetch(`${endPoints.fav}/remove/${productId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error("Failed to remove from favorites");
      }

      const json = await res.json();
      if (json.successful) {
        // Refresh favs
        await getUserFavs();
      }
      return json;
    } catch (error) {
      console.error("Failed to remove from favorites:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const isFav = (productId) => {
    return value.favs.some(fav => fav.productId._id === productId);
  };

  // --- Cart Functions ---

  const getUserCart = useCallback(async () => {
    try {
      const cart = readStoredCart(window.localStorage);
      setValue((prev) => ({
        ...prev,
        cart,
        cartLoading: false,
      }));
    } catch (error) {
      console.error("Load cart error:", error.message);
      setValue((prev) => ({ ...prev, cartLoading: false }));
    }
  }, []);

  const addToCart = async (productId, quantity, color, size, productData) => {
    try {
      const product = productData || value.products.find((item) => String(item._id) === String(productId));
      if (!product || product.stock === false) {
        return { successful: false, msg: "المنتج غير متاح حالياً" };
      }

      const item = createCartItem(product, quantity, color, size);
      if (!item) return { successful: false, msg: "بيانات المنتج أو الكمية غير صالحة" };

      const existing = value.cart.find((entry) => entry.cartId === item.cartId);
      const nextQuantity = (existing?.quantity || 0) + quantity;
      if (nextQuantity > 99) {
        return { successful: false, msg: "الحد الأقصى للكمية في السلة هو 99" };
      }
      const nextCart = existing
        ? value.cart.map((entry) => entry.cartId === item.cartId
          ? { ...item, quantity: nextQuantity }
          : entry)
        : [...value.cart, item];
      writeStoredCart(window.localStorage, nextCart);
      setValue((prev) => ({ ...prev, cart: nextCart }));
      return { successful: true };
    } catch (error) {
      console.error("Add to cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const updateCartQty = async (itemId, quantity) => {
    try {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return { successful: false, msg: "الكمية غير صالحة" };
      }
      const cart = value.cart.map((item) => item.cartId === itemId
        ? { ...item, quantity }
        : item);
      writeStoredCart(window.localStorage, cart);
      setValue((prev) => ({ ...prev, cart }));
      return { successful: true };
    } catch (error) {
      console.error("Update cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const cart = value.cart.filter((item) => item.cartId !== itemId);
      writeStoredCart(window.localStorage, cart);
      setValue((prev) => ({ ...prev, cart }));
      return { successful: true };
    } catch (error) {
      console.error("Remove from cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const clearCart = async () => {
    try {
      writeStoredCart(window.localStorage, []);
      setValue((prev) => ({ ...prev, cart: [] }));
      return { successful: true };
    } catch (error) {
      console.error("Clear cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  useEffect(() => {
    getUserCart();
  }, [getUserCart]);

  const contextValue = {
    ...value,
    getProducts,
    getUserFavs,
    addToFav,
    removeFromFav,
    isFav,
    getUserCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
  };

  return (
    <MainContext.Provider value={contextValue}>
      {children}
    </MainContext.Provider>
  );
}

export const useMain = () => {
  const context = useContext(MainContext);

  if (context === undefined) {
    throw new Error("useMain must be used within a MainProvider");
  }
  return context;
}
