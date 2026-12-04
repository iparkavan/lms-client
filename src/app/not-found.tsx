import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { jwtDecode } from "jwt-decode";
import { HomeIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ACCESS_TOKEN, UserRole } from "@/utils/contants";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

type TokenPayload = { role?: UserRole };

export default async function NotFound() {
  const token = (await cookies()).get(ACCESS_TOKEN)?.value;
  let homeRoute = "/";

  if (token) {
    try {
      const { role } = jwtDecode<TokenPayload>(token);
      if (role === UserRole.ADMIN) homeRoute = "/admin";
      else if (role === UserRole.INSTRUCTOR) homeRoute = "/instructor";
    } catch {
      // Keep unauthenticated users on the public home page.
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        The page you’re looking for may have moved or no longer exists.
      </p>
      <Link href={homeRoute} className={`${buttonVariants()} mt-8`}>
        <HomeIcon className="mr-2 h-4 w-4" />
        Back to Learnify
      </Link>
    </main>
  );
}
