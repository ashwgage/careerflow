"use client";

import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { auth } from "@/lib/firebase/client";
import { ensureUserProfile } from "@/services/user-profile";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  profileError: string | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

export function AuthProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setProfileError(null);

        if (!currentUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        try {
          await ensureUserProfile(currentUser);
          setUser(currentUser);
        } catch (error) {
          console.error("Unable to create user profile:", error);
          setProfileError(
            "Your account is signed in, but your profile could not be loaded.",
          );
          setUser(currentUser);
        } finally {
          setLoading(false);
        }
      },
    );

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      profileError,
    }),
    [user, loading, profileError],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}