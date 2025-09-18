"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  messId?: string;
  role?: "manager" | "member";
}

export const useUserProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const ref = doc(db, "users", user.uid);
    const unsub = onSnapshot(ref, (snapshot) => {
      if (snapshot.exists()) {
        setProfile(snapshot.data() as UserProfile);
      } else {
        setProfile({
          uid: user.uid,
          email: user.email ?? "",
          displayName: user.displayName ?? "",
        });
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  return { profile, loading };
};
