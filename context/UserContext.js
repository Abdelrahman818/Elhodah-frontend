"use client";

import { endPoints } from "@/config";
import { createContext, useContext, useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";

const UserContext = createContext(undefined);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [firebaseToken, setFirebaseToken] = useState(null);

  const getUserData = async (token) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(endPoints.getCurrentUser, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const json = await res.json();
      if (json.successful) {
        setUser(json.data);
        return json.data;
      } else {
        setUser(null);
        return null;
      }
    } catch (err) {
      setError(err.message);
      setUser(null);
      console.error("Fetch user error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          setFirebaseToken(token);
          await getUserData(token);
        } catch (err) {
          console.error("Token error:", err);
          setUser(null);
          setFirebaseToken(null);
          setLoading(false);
        }
      } else {
        setUser(null);
        setFirebaseToken(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      // Optional: Inform backend to clear any remaining cookies if needed
      await fetch(endPoints.logout, { method: 'POST' });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const value = {
    user,
    loading,
    error,
    isLoggedIn: !!user,
    firebaseToken,
    refreshUser: async (token = firebaseToken) => {
      if (!token) return null;
      setFirebaseToken(token);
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
