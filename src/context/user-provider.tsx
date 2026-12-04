"use client";

import { useEffect } from "react";
import { useUserInfoStore } from "@/store/userInfo-store";
import type { UserInfoProfileType } from "@/types/auth-types";

export function UserProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: UserInfoProfileType | null;
}) {
  const setUser = useUserInfoStore((state) => state.setUser);
  const clearUser = useUserInfoStore((state) => state.clearUser);

  useEffect(() => {
    if (initialUser) setUser(initialUser);
    else clearUser();
  }, [initialUser, setUser, clearUser]);

  return <>{children}</>;
}
