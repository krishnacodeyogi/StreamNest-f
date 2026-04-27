"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/lib/api";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { initFromStorage, setUser, token, logout } = useAuthStore();

  useEffect(() => {
    initFromStorage();
  }, []);

  useEffect(() => {
    if (token) {
      authApi
        .getMe()
        .then((res) => {
          setUser(res.data.data.user);
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  return <>{children}</>;
}
