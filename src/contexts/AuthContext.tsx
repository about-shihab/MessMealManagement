"use client";

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";

import { auth, db } from "@/lib/firebase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({ prompt: "select_account" });

const handleAuthError = (message: string, error: unknown) => {
  console.error(message, error);
  toast.error(message);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Signed in successfully");
    } catch (error) {
      handleAuthError("Unable to sign in", error);
      throw error;
    }
  };

  const register = async (email: string, password: string, displayName: string) => {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (credential.user && displayName) {
        await updateProfile(credential.user, { displayName });
      }
      const timestamp = new Date().toISOString();
      const createdAt = credential.user?.metadata.creationTime ?? timestamp;
      await setDoc(
        doc(db, "users", credential.user.uid),
        {
          uid: credential.user.uid,
          email,
          displayName,
          createdAt,
          lastLoginAt: timestamp,
        },
        { merge: true },
      );
      toast.success("Account created");
    } catch (error) {
      handleAuthError("Unable to create account", error);
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const { user: googleUser } = credential;
      const timestamp = new Date().toISOString();
      const createdAt = googleUser.metadata.creationTime ?? timestamp;
      await setDoc(
        doc(db, "users", googleUser.uid),
        {
          uid: googleUser.uid,
          email: googleUser.email ?? "",
          displayName: googleUser.displayName ?? "",
          photoURL: googleUser.photoURL ?? null,
          createdAt,
          lastLoginAt: timestamp,
        },
        { merge: true },
      );
      toast.success("Signed in with Google");
    } catch (error) {
      handleAuthError("Unable to sign in with Google", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out");
    } catch (error) {
      handleAuthError("Unable to sign out", error);
      throw error;
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, signIn, register, signInWithGoogle, logout }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
