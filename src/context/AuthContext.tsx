"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  clearFirestorePermissionError,
  reportFirestoreError,
  subscribeFirestorePermissionError,
} from "@/lib/firestoreError";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  permissionError: boolean;
  dismissPermissionError: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState(false);

  useEffect(() => {
    return subscribeFirestorePermissionError((hasError) => {
      setPermissionError(hasError);
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // ✅ SET USER IMMEDIATELY
      setUser(firebaseUser);

      // ✅ STOP LOADING IMMEDIATELY
      setLoading(false);

      if (!firebaseUser) {
        clearFirestorePermissionError();
        return;
      }

      // 🔹 Firestore side-effect (NON-BLOCKING for routing)
      try {
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        clearFirestorePermissionError();

        if (!userSnap.exists()) {
          await setDoc(userRef, {
            email: firebaseUser.email,
            provider: firebaseUser.providerData[0]?.providerId ?? "unknown",
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        reportFirestoreError("AuthContext user document sync", error);
      }
    });

    return () => unsubscribe();
  }, []);

  const dismissPermissionError = () => {
    clearFirestorePermissionError();
  };

  return (
    <AuthContext.Provider value={{ user, loading, permissionError, dismissPermissionError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
