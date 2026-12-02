"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/lms-pages/landing-page/NavBar";

export default function ConditionalNavbar() {
  const pathname = usePathname();
  const isCourseWatchPage = /^\/courses\/[^/]+\/watch\/?$/.test(pathname);

  if (isCourseWatchPage) return null;
  return <Navbar />;
}
