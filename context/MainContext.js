"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { auth } from "@/firebaseConfig";
import { endPoints } from "@/config";
import { useUser } from "@/context/UserContext";
import { fetchDemoProducts, isDemoMode } from "@/lib/demoMode";
import { clearLegacyElhodaLocalStorage } from "@/lib/legacyStorage.mjs";

const MainContext = createContext(undefined);

async function getAuthHeaders(extraHeaders = {}) {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) {
    throw new Error("يرجى تسجيل الدخول لحفظ السلة والمفضلة في حسابك.");
  }

  return {
    ...extraHeaders,
    Authorization: `Bearer ${await firebaseUser.getIdToken()}`,
  };
}

async function readApiResponse(response, fallbackMessage) {
  const result = await response.json();
  if (!response.ok || !result.successful) {
    throw new Error(result.msg || fallbackMessage);
  }
  return result;
}

function normalizeCartItem(item) {
  return {
    ...item,
    cartId: String(item._id),
    productId: String(item.productId?._id || item.productId),
    quantity: Number(item.quantity),
    color: item.color || null,
    size: item.size || null,
  };
}

export const MainProvider = ({ children }) => {
  const { user, loading: userLoading } = useUser();
  const cartRequestId = useRef(0);
  const favRequestId = useRef(0);
  const [value, setValue] = useState({
    products: [],
    loading: true,
    error: null,
    favs: [],
    favLoading: false,
    favError: null,
    cart: [],
    cartLoading: true,
    cartError: null,
  });

  const getProducts = useCallback(async () => {
    try {
      setValue((previous) => ({ ...previous, loading: true }));
      if (isDemoMode) {
        const products = await fetchDemoProducts();
        setValue((previous) => ({ ...previous, products, loading: false, error: null }));
        return;
      }

      const response = await fetch(endPoints.products);
      const result = await readApiResponse(response, "Failed to fetch products");
      setValue((previous) => ({
        ...previous,
        products: Array.isArray(result.data) ? result.data : [],
        loading: false,
        error: null,
      }));
    } catch (error) {
      console.error("Failed to fetch products:", error.message);
      setValue((previous) => ({ ...previous, loading: false, error: error.message }));
    }
  }, []);

  const getUserFavs = useCallback(async () => {
    if (userLoading) {
      favRequestId.current += 1;
      setValue((previous) => ({ ...previous, favs: [], favLoading: true }));
      return;
    }
    if (!user || isDemoMode) {
      favRequestId.current += 1;
      setValue((previous) => ({
        ...previous,
        favs: [],
        favLoading: false,
        favError: null,
      }));
      return;
    }

    const requestId = ++favRequestId.current;
    setValue((previous) => ({
      ...previous,
      favs: [],
      favLoading: true,
      favError: null,
    }));
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${endPoints.fav}/user`, { headers });
      const result = await readApiResponse(response, "تعذر تحميل المفضلة");
      if (requestId !== favRequestId.current) return;
      setValue((previous) => ({
        ...previous,
        favs: Array.isArray(result.data) ? result.data : [],
        favLoading: false,
        favError: null,
      }));
    } catch (error) {
      if (requestId !== favRequestId.current) return;
      console.error("Failed to fetch favorites:", error.message);
      setValue((previous) => ({
        ...previous,
        favLoading: false,
        favError: error.message,
      }));
    }
  }, [user, userLoading]);

  const addToFav = async (productId) => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول أولاً لحفظ المنتج في المفضلة." };
    }
    if (isDemoMode) {
      return { successful: false, msg: "المفضلة متاحة للمنتجات المسجلة في المتجر فقط." };
    }

    try {
      const headers = await getAuthHeaders({ "Content-Type": "application/json" });
      const response = await fetch(`${endPoints.fav}/add`, {
        method: "POST",
        headers,
        body: JSON.stringify({ productId }),
      });
      const result = await readApiResponse(response, "تعذر إضافة المنتج إلى المفضلة");
      await getUserFavs();
      return result;
    } catch (error) {
      console.error("Failed to add to favorites:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const removeFromFav = async (productId) => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول أولاً لإدارة المنتجات المفضلة." };
    }
    if (isDemoMode) {
      return { successful: false, msg: "المفضلة متاحة للمنتجات المسجلة في المتجر فقط." };
    }

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${endPoints.fav}/remove/${encodeURIComponent(productId)}`, {
        method: "DELETE",
        headers,
      });
      const result = await readApiResponse(response, "تعذر حذف المنتج من المفضلة");
      await getUserFavs();
      return result;
    } catch (error) {
      console.error("Failed to remove from favorites:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const isFav = (productId) => value.favs.some((favorite) => (
    String(favorite.productId?._id || favorite.productId) === String(productId)
  ));

  const getUserCart = useCallback(async () => {
    if (userLoading) {
      cartRequestId.current += 1;
      setValue((previous) => ({ ...previous, cart: [], cartLoading: true }));
      return;
    }
    if (!user || isDemoMode) {
      cartRequestId.current += 1;
      setValue((previous) => ({
        ...previous,
        cart: [],
        cartLoading: false,
        cartError: null,
      }));
      return;
    }

    const requestId = ++cartRequestId.current;
    setValue((previous) => ({
      ...previous,
      cart: [],
      cartLoading: true,
      cartError: null,
    }));
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(endPoints.cart(), { headers });
      const result = await readApiResponse(response, "تعذر تحميل سلة التسوق");
      if (requestId !== cartRequestId.current) return;
      setValue((previous) => ({
        ...previous,
        cart: Array.isArray(result.data) ? result.data.map(normalizeCartItem) : [],
        cartLoading: false,
        cartError: null,
      }));
    } catch (error) {
      if (requestId !== cartRequestId.current) return;
      console.error("Load cart error:", error.message);
      setValue((previous) => ({
        ...previous,
        cartLoading: false,
        cartError: error.message,
      }));
    }
  }, [user, userLoading]);

  const addToCart = async (productId, quantity, color, size) => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول أولاً لحفظ المنتجات في سلة حسابك." };
    }
    if (isDemoMode) {
      return { successful: false, msg: "السلة متاحة للمنتجات المسجلة في المتجر فقط." };
    }

    try {
      const headers = await getAuthHeaders({ "Content-Type": "application/json" });
      const response = await fetch(endPoints.cart(), {
        method: "POST",
        headers,
        body: JSON.stringify({ productId, quantity, color, size }),
      });
      const result = await readApiResponse(response, "تعذر إضافة المنتج إلى السلة");
      await getUserCart();
      return result;
    } catch (error) {
      console.error("Add to cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const updateCartQty = async (itemId, quantity) => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول لإدارة سلة حسابك." };
    }

    try {
      const headers = await getAuthHeaders({ "Content-Type": "application/json" });
      const response = await fetch(`${endPoints.cart()}/item/${encodeURIComponent(itemId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ quantity }),
      });
      const result = await readApiResponse(response, "تعذر تحديث كمية المنتج");
      await getUserCart();
      return result;
    } catch (error) {
      console.error("Update cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const removeFromCart = async (itemId) => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول لإدارة سلة حسابك." };
    }

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${endPoints.cart()}/item/${encodeURIComponent(itemId)}`, {
        method: "DELETE",
        headers,
      });
      const result = await readApiResponse(response, "تعذر حذف المنتج من السلة");
      await getUserCart();
      return result;
    } catch (error) {
      console.error("Remove from cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  const clearCart = async () => {
    if (!user) {
      return { successful: false, msg: "سجل الدخول لإدارة سلة حسابك." };
    }

    try {
      const headers = await getAuthHeaders();
      const response = await fetch(endPoints.cart(), { method: "DELETE", headers });
      const result = await readApiResponse(response, "تعذر إفراغ سلة التسوق");
      setValue((previous) => ({ ...previous, cart: [], cartError: null }));
      return result;
    } catch (error) {
      console.error("Clear cart error:", error.message);
      return { successful: false, msg: error.message };
    }
  };

  useEffect(() => {
    try {
      clearLegacyElhodaLocalStorage(window.localStorage);
    } catch (error) {
      console.error("Unable to clear legacy Elhoda browser data:", error);
    }
  }, []);

  useEffect(() => {
    getProducts();
  }, [getProducts]);

  useEffect(() => {
    getUserCart();
    getUserFavs();
  }, [getUserCart, getUserFavs]);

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
};

export const useMain = () => {
  const context = useContext(MainContext);
  if (context === undefined) {
    throw new Error("useMain must be used within a MainProvider");
  }
  return context;
};
