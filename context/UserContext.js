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
  const sessionFirebaseUid = useRef(null);
  const suppressFirebaseRefresh = useRef(false);
  const firebaseExchange = useRef(null);

  const getUserData = useCallback(async (token) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(endPoints.getCurrentUser, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (response.status === 401) {
        sessionReady.current = false;
        clearAccessToken();
        setUser(null);
        setAccessToken(null);
        return null;
      }
      if (!response.ok || !result.successful) {
        throw new Error(result.msg || "Unable to load your account");
      }
      sessionReady.current = true;
      setUser(result.data);
      return result.data;
    } catch (requestError) {
      setError(requestError.message);
      setUser(null);
      console.error("Fetch user error:", requestError);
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
    if (firebaseExchange.current?.uid === firebaseUser.uid) {
      return firebaseExchange.current.promise;
    }

    const exchange = { uid: firebaseUser.uid, promise: null };
    exchange.promise = (async () => {
      const idToken = await firebaseUser.getIdToken(true);
      const response = await fetch(endPoints.firebaseSession, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("تعذر قراءة رد خادم تسجيل الدخول. تحقق من إعدادات API.");
      }
      if (!response.ok || !result.successful || !result.data?.token) {
        throw new Error(result.msg || "تعذر تسجيل الدخول باستخدام Firebase");
      }
      if (getFirebaseAuth().currentUser?.uid !== firebaseUser.uid) return null;
      const profile = await establishSession(result.data.token);
      if (profile) sessionFirebaseUid.current = firebaseUser.uid;
      return profile;
    })();

    firebaseExchange.current = exchange;
    try {
      return await exchange.promise;
    } finally {
      if (firebaseExchange.current === exchange) firebaseExchange.current = null;
    }
  }, [establishSession]);

  useEffect(() => {
    let active = true;

    const authenticateFirebaseUser = async (firebaseUser) => {
      if (!active) return;
      if (sessionReady.current && getAccessToken()) {
        setLoading(false);
        return;
      }
      if (!firebaseUser) {
        sessionReady.current = false;
        sessionFirebaseUid.current = null;
        if (getAccessToken()) clearAccessToken();
        setUser(null);
        setAccessToken(null);
        setError(null);
        setLoading(false);
        return;
      }
      if (!firebaseUser.emailVerified) {
        sessionReady.current = false;
        sessionFirebaseUid.current = null;
        if (getAccessToken()) clearAccessToken();
        setUser(null);
        setAccessToken(null);
        setError("يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول");
        setLoading(false);
        return;
      }

      try {
        if (
          sessionReady.current &&
          sessionFirebaseUid.current === firebaseUser.uid &&
          getAccessToken()
        ) {
          setLoading(false);
          return;
        }
        sessionReady.current = false;
        sessionFirebaseUid.current = null;
        if (getAccessToken()) clearAccessToken();
        setUser(null);
        setAccessToken(null);
        if (!active) return;
        const profile = await establishFirebaseSession(firebaseUser);
        if (!active || getFirebaseAuth().currentUser?.uid !== firebaseUser.uid) return;
        if (!profile) setError("تعذر تحميل بيانات الحساب");
      } catch (authError) {
        if (!active || getFirebaseAuth().currentUser?.uid !== firebaseUser.uid) return;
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
        authenticateFirebaseUser(getFirebaseAuth().currentUser);
      } catch (authError) {
        setError(authError.message);
        setLoading(false);
      }
    };

    window.addEventListener("elhoda:session-expired", handleSessionExpired);

    let unsubscribe;
    try {
      unsubscribe = onAuthStateChanged(
        getFirebaseAuth(),
        authenticateFirebaseUser,
        (authError) => {
          if (!active) return;
          setError(authError.message);
          setLoading(false);
        }
      );
    } catch (authError) {
      setError(authError.message);
      setLoading(false);
    }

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
        setError(authError.message);
      }
      sessionReady.current = false;
      sessionFirebaseUid.current = null;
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
