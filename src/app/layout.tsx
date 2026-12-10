import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/Theme/theme-provider";
import QueryProvider from "@/context/query-provider";
import { UserProvider } from "@/context/user-provider";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { safeFetch } from "@/utils/safe-fetch";
import { UserInfoProfileType } from "@/types/auth-types";
import ConditionalNavbar from "@/components/common/conditional-navbar";
import GoogleOneTap from "@/components/common/google-one-tap";
import { getApiBaseUrl, getSiteUrl } from "@/utils/server-config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const description =
    "Learn practical skills with expert-led online courses on Learnify.";
  return {
    metadataBase: await getSiteUrl(),
    title: { default: "Learnify", template: "%s | Learnify" },
    applicationName: "Learnify",
    description,
    keywords: ["online courses", "e-learning", "professional development", "Learnify"],
    openGraph: {
      type: "website",
      siteName: "Learnify",
      title: "Learnify | Learn practical skills online",
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: "Learnify | Learn practical skills online",
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const API_URL = getApiBaseUrl();

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  let user: UserInfoProfileType | null = null;

  if (token) {
    try {
      const { data, error } = await safeFetch<{ user?: UserInfoProfileType }>(
        `${API_URL}/user/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
        {} as { user?: UserInfoProfileType },
      );
      user = data?.user || null;
      if (error) console.error("Unable to load the current user:", error);
    } catch (err) {
      console.error("Unable to load the current user:", err);
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Razorpay Checkout Script */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="beforeInteractive"
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <QueryProvider>
            <UserProvider initialUser={user}>
              <ConditionalNavbar initialUser={user} />
              <GoogleOneTap />
              {children}
              <Toaster />
            </UserProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
