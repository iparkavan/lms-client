"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader } from "lucide-react";
import axiosClient from "@/utils/axios-client";
import { useUserInfoStore } from "@/store/userInfo-store";
import { LOGIN_ROUTE } from "@/utils/routes";
import type { UserInfoProfileType } from "@/types/auth-types";
import {
  clearAuthSession,
  getPostLoginRedirectPath,
  getSafeRedirectPath,
  persistAuthSession,
} from "@/utils/auth-session";

export default function GoogleSuccess() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setUser } = useUserInfoStore();

  useEffect(() => {
    let cancelled = false;
    const token = searchParams.get("token");
    const safeRedir = getSafeRedirectPath(searchParams.get("redir"));

    if (!token) {
      router.replace(`${LOGIN_ROUTE}&error=google_auth_failed`);
      return;
    }

    persistAuthSession(token);

    axiosClient
      .get<{ user: UserInfoProfileType }>("/auth/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        if (cancelled) return;

        const user = res.data?.user;
        if (!user) {
          throw new Error("Profile payload missing user");
        }

        setUser(user);
        window.location.replace(getPostLoginRedirectPath(user, safeRedir));
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthSession();
        router.replace(`${LOGIN_ROUTE}&error=google_auth_failed`);
      });

    return () => {
      cancelled = true;
    };
  }, [router, searchParams, setUser]);

  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
      <Loader className="h-7 w-7 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">
        Completing your Google sign-in...
      </p>
    </div>
  );
}
