"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/lms-pages/landing-page/NavBar";
import type { UserInfoProfileType } from "@/types/auth-types";

export default function ConditionalNavbar({
  initialUser,
}: {
  initialUser: UserInfoProfileType | null;
}) {
  const pathname = usePathname();
  const isCourseWatchPage = /^\/courses\/[^/]+\/watch\/?$/.test(pathname);

  if (isCourseWatchPage) return null;
  return <Navbar initialUser={initialUser} />;
}
