"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { ACCESS_TOKEN, UserRole } from "@/utils/contants";
import { useUserInfoStore } from "@/store/userInfo-store";
import {
  getGoogleConfigQueryFn,
  googleOneTapMutationFn,
} from "@/apis/auth-api";
import {
  getPostLoginRedirectPath,
  getSafeRedirectPath,
  persistAuthSession,
} from "@/utils/auth-session";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GooglePromptNotification {
  isNotDisplayed?: () => boolean;
  isSkippedMoment?: () => boolean;
  getNotDisplayedReason?: () => string;
  getSkippedReason?: () => string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            itp_support?: boolean;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          prompt: (
            listener?: (notification: GooglePromptNotification) => void,
          ) => void;
          cancel: () => void;
        };
      };
    };
  }
}

const SKIPPED_PATH_PREFIXES = [
  "/auth/success",
  "/admin-login",
  "/student-profile-setup",
  "/instructor-profile-setup",
  "/403",
];

export default function GoogleOneTap() {
  const pathname = usePathname();
  const user = useUserInfoStore((state) => state.user);
  const setUser = useUserInfoStore((state) => state.setUser);

  const [mounted, setMounted] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [clientId, setClientId] = useState<string | null>(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || null,
  );

  const hasPromptedRef = useRef(false);
  const isAuthenticatingRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    if (window.google?.accounts?.id) {
      setScriptLoaded(true);
    }
  }, []);

  const shouldSkipPrompt =
    !mounted ||
    !!user ||
    !!Cookies.get(ACCESS_TOKEN) ||
    SKIPPED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  // Fetch public Google Client ID from backend if not configured in client env
  useEffect(() => {
    if (clientId || shouldSkipPrompt) return;

    let cancelled = false;
    getGoogleConfigQueryFn()
      .then((res) => {
        if (!cancelled && res.clientId) {
          setClientId(res.clientId);
        }
      })
      .catch(() => {
        // Silently skip One Tap if backend config is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, shouldSkipPrompt]);

  const handleCredentialResponse = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (!response.credential || isAuthenticatingRef.current) return;
      isAuthenticatingRef.current = true;

      try {
        const params = new URLSearchParams(window.location.search);
        const modeParam = params.get("mode");
        const mode =
          pathname === "/teaching" || modeParam === UserRole.INSTRUCTOR
            ? UserRole.INSTRUCTOR
            : UserRole.STUDENT;

        const data = await googleOneTapMutationFn({
          credential: response.credential,
          mode,
        });

        persistAuthSession(data.token);
        setUser(data.user);
        toast.success("Signed in with Google");

        const safeRedir = getSafeRedirectPath(params.get("redir"));

        if (
          data.user.role === UserRole.ADMIN ||
          data.user.role === UserRole.INSTRUCTOR ||
          (data.user.role === UserRole.STUDENT && !data.user.studentProfile) ||
          pathname.startsWith("/passwordless-auth")
        ) {
          const fallbackPath =
            pathname.startsWith("/passwordless-auth") || safeRedir
              ? safeRedir
              : pathname;
          window.location.replace(
            getPostLoginRedirectPath(data.user, fallbackPath),
          );
          return;
        }

        window.location.reload();
      } catch (error: unknown) {
        const axiosMessage =
          typeof error === "object" &&
          error !== null &&
          "response" in error &&
          typeof (error as { response?: { data?: { message?: unknown } } })
            .response?.data?.message === "string"
            ? (error as { response: { data: { message: string } } }).response
                .data.message
            : null;
        toast.error(axiosMessage || "Google sign-in failed. Please try again.");
      } finally {
        isAuthenticatingRef.current = false;
      }
    },
    [pathname, setUser],
  );

  // Cancel any open prompt if user logs in or navigates to a skipped path
  useEffect(() => {
    if (shouldSkipPrompt) {
      if (mounted) {
        window.google?.accounts?.id?.cancel();
      }
      if (user) {
        hasPromptedRef.current = false;
      }
      return;
    }

    if (!scriptLoaded || !clientId || hasPromptedRef.current) return;

    const googleId = window.google?.accounts?.id;
    if (!googleId) return;

    hasPromptedRef.current = true;

    googleId.initialize({
      client_id: clientId,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
      itp_support: true,
      use_fedcm_for_prompt: true,
    });

    googleId.prompt();
  }, [
    clientId,
    handleCredentialResponse,
    mounted,
    scriptLoaded,
    shouldSkipPrompt,
    user,
  ]);

  if (shouldSkipPrompt) {
    return null;
  }

  return (
    <Script
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={() => setScriptLoaded(true)}
    />
  );
}
