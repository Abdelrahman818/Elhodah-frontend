"use client";

import { endPoints } from "@/config";
import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { clearAccessToken, getAccessToken, saveAccessToken } from "@/lib/authToken";

const UserContext = createContext(undefined);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const sessionReady = useRef(false);
  const suppressFirebaseRefresh = useRef(false);
  const firebaseExchange = useRef(null);

  const getUserData = useCallback(async (token) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(endPoints.getCurrentUser, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (res.status === 401) {
        sessionReady.current = false;
        clearAccessToken();
        setUser(null);
        setAccessToken(null);
        return null;
      }
      if (!res.ok || !json.successful) {
        throw new Error(json.msg || "Unable to load your account");
      }
      sessionReady.current = true;
      setUser(json.data);
      return json.data;
    } catch (err) {
      setError(err.message);
      setUser(null);
      console.error("Fetch user error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const establishSession = useCallback(async (token) => {
    saveAccessToken(token);
    setAccessToken(token);
    const profile = await getUserData(token);
    if (!profile) {
      sessionReady.current = false;
      if (!getAccessToken()) setAccessToken(null);
    }
    return profile;
  }, [getUserData]);

  const establishFirebaseSession = useCallback(async (firebaseUser) => {
    if (!firebaseUser?.emailVerified) {
      throw new Error("يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول");
    }
    if (firebaseExchange.current) return firebaseExchange.current;

    const exchange = (async () => {
      const idToken = await firebaseUser.getIdToken(true);
      let response;
      try {
        response = await fetch(endPoints.firebaseSession, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
      } catch {
        throw new Error("تعذر الوصول إلى خادم تسجيل الدخول. تحقق من NEXT_PUBLIC_API_URL وأن خادم API يعمل.");
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error(response.status === 404
          ? "مسار Firebase غير موجود في خادم API. انشر تحديث API الذي يضيف /api/auth/firebase."
          : "خادم تسجيل الدخول أعاد صفحة بدلاً من بيانات API. تحقق من NEXT_PUBLIC_API_URL.");
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("خادم تسجيل الدخول أعاد بيانات غير صالحة. تحقق من نشر /api/auth/firebase.");
      }
      if (!response.ok || !result.successful || !result.data?.token) {
        throw new Error(result.msg || "تعذر تسجيل الدخول باستخدام Firebase");
      }
      return establishSession(result.data.token);
    })();

    firebaseExchange.current = exchange;
    try {
      return await exchange;
    } finally {
      if (firebaseExchange.current === exchange) firebaseExchange.current = null;
    }
  }, [establishSession]);

  useEffect(() => {
    let active = true;
    let unsubscribe;

    const authenticateFirebaseUser = async (firebaseUser) => {
      if (!active) return;
      if (sessionReady.current && getAccessToken()) {
        setLoading(false);
        return;
      }
      if (!firebaseUser) {
        setUser(null);
        setAccessToken(null);
        setLoading(false);
        return;
      }
      if (!firebaseUser.emailVerified) {
        setUser(null);
        setAccessToken(null);
        setError("يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول");
        setLoading(false);
        return;
      }

      try {
        const profile = await establishFirebaseSession(firebaseUser);
        if (!active) return;
        if (!profile) setError("تعذر تحميل بيانات الحساب");
      } catch (authError) {
        if (!active) return;
        setError(authError.message);
        setUser(null);
        setAccessToken(null);
        setLoading(false);
      }
    };

    const handleSessionExpired = () => {
      sessionReady.current = false;
      setUser(null);
      setAccessToken(null);
      if (suppressFirebaseRefresh.current) {
        setLoading(false);
        return;
      }

      try {
        const firebaseUser = getFirebaseAuth().currentUser;
        if (firebaseUser) {
          authenticateFirebaseUser(firebaseUser);
        } else {
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    };

    window.addEventListener("elhoda:session-expired", handleSessionExpired);

    const restoreSession = async () => {
      const token = getAccessToken();
      if (token) {
        setAccessToken(token);
        await getUserData(token);
      }
      if (!active) return;

      try {
        unsubscribe = onAuthStateChanged(getFirebaseAuth(), authenticateFirebaseUser, (authError) => {
          if (!active) return;
          setError(authError.message);
          setLoading(false);
        });
      } catch (authError) {
        if (!active) return;
        if (!sessionReady.current) setError(authError.message);
        setLoading(false);
      }
    };

    restoreSession().catch((authError) => {
      if (!active) return;
      setError(authError.message);
      setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe?.();
      window.removeEventListener("elhoda:session-expired", handleSessionExpired);
    };
  }, [establishFirebaseSession, getUserData]);

  const logout = async () => {
    suppressFirebaseRefresh.current = true;
    try {
      if (accessToken) {
        const response = await fetch(endPoints.logout, {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!response.ok) throw new Error("Unable to invalidate the API session");
      }
    } catch (logoutError) {
      console.error("Logout error:", logoutError);
      setError(logoutError.message);
    } finally {
      try {
        const auth = getFirebaseAuth();
        if (auth.currentUser) await signOut(auth);
      } catch (authError) {
        console.error("Firebase logout error:", authError);
      }
      sessionReady.current = false;
      clearAccessToken();
      setUser(null);
      setAccessToken(null);
      suppressFirebaseRefresh.current = false;
    }
  };

  const value = {
    user,
    loading,
    error,
    isLoggedIn: !!user,
    accessToken,
    establishSession,
    establishFirebaseSession,
    refreshUser: async (token = accessToken) => {
      if (!token) return null;
      return getUserData(token);
    },
    logout,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }

  return context;
};
