import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { ACCESS_TOKEN, UserRole } from "@/utils/contants";
import { hasAccess } from "@/utils/routes";
import type { UserInfoProfileType } from "@/types/auth-types";

export const getSafeRedirectPath = (redir: string | null): string | null => {
  if (!redir || !redir.startsWith("/") || redir.startsWith("//")) {
    return null;
  }
  return redir;
};

const getCookieExpiry = (token: string): Date | number => {
  try {
    const decoded = jwtDecode<{ exp?: number }>(token);
    if (decoded.exp && Number.isFinite(decoded.exp)) {
      return new Date(decoded.exp * 1000);
    }
  } catch {
    // Fall back to 7 days if token cannot be decoded on client
  }
  return 7;
};

export const persistAuthSession = (token: string): void => {
  Cookies.set(ACCESS_TOKEN, token, {
    path: "/",
    sameSite: "lax",
    secure: window.location.protocol === "https:",
    expires: getCookieExpiry(token),
  });
};

export const clearAuthSession = (): void => {
  Cookies.remove(ACCESS_TOKEN, { path: "/" });
};

export const getPostLoginRedirectPath = (
  user: UserInfoProfileType,
  safeRedir?: string | null,
): string => {
  if (user.role === UserRole.ADMIN) {
    return safeRedir && hasAccess(safeRedir, user.role) ? safeRedir : "/admin";
  }

  if (user.role === UserRole.INSTRUCTOR) {
    return safeRedir && hasAccess(safeRedir, user.role)
      ? safeRedir
      : "/instructor";
  }

  if (user.role === UserRole.STUDENT) {
    const allowedStudentRedir =
      safeRedir &&
      !safeRedir.startsWith("/instructor") &&
      !safeRedir.startsWith("/admin")
        ? safeRedir
        : null;

    if (!user.studentProfile) {
      return allowedStudentRedir
        ? `/student-profile-setup?redir=${encodeURIComponent(allowedStudentRedir)}`
        : "/student-profile-setup";
    }

    return allowedStudentRedir || "/";
  }

  return "/";
};
