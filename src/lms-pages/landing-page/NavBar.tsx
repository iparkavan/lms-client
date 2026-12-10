"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BookOpen, Loader, Menu, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ThemeModeToggle } from "@/components/Theme/theme-toggle";
import { LOGIN_ROUTE, SIGNUP_ROUTE } from "@/utils/routes";
import { usePathname, useRouter } from "next/navigation";
import { useUserInfoStore } from "@/store/userInfo-store";
import { UserAvatarDropdownMenu } from "@/app/(root)/_components/user-avatar-dropdown-menu";
import { UserRole } from "@/utils/contants";
import type { UserInfoProfileType } from "@/types/auth-types";
import { createCourseMutateFn } from "@/apis/course-api";
import { useMutation } from "@tanstack/react-query";

const Navbar = ({
  initialUser = null,
}: {
  initialUser?: UserInfoProfileType | null;
}) => {
  const storedUser = useUserInfoStore((state) => state.user);
  const [hasHydrated, setHasHydrated] = useState(false);
  const user = storedUser ?? (hasHydrated ? null : initialUser);
  const [isOpen, setIsOpen] = useState(false);
  const [isDesktopAvatarMenuOpen, setIsDesktopAvatarMenuOpen] = useState(false);
  const [isMobileAvatarMenuOpen, setIsMobileAvatarMenuOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const { mutate: createCourseMutate, isPending: isCreateCoursePending } =
    useMutation({
      mutationFn: createCourseMutateFn,
      mutationKey: ["create-course"],
    });

  useEffect(() => setHasHydrated(true), []);

  const handleCreateCourse = () => {
    if (isCreateCoursePending) return;

    createCourseMutate(
      { title: "Untitled Course" },
      {
        onSuccess: (data) => {
          router.push(`/instructor/courses/${data.course.id}`);
        },
      },
    );
  };

  const roleLinks = useMemo(() => {
    if (user?.role === UserRole.ADMIN) {
      return [
        { label: "Admin dashboard", href: "/admin" },
        { label: "Review courses", href: "/admin/courses" },
      ];
    }
    if (user?.role === UserRole.INSTRUCTOR) {
      return [
        { label: "Dashboard", href: "/instructor" },
        { label: "My courses", href: "/instructor/courses" },
      ];
    }
    if (user?.role === UserRole.STUDENT) {
      return [{ label: "Explore courses", href: "/#courses" }];
    }
    return [];
  }, [user?.role]);

  const isDashboardRoute =
    pathname.startsWith("/instructor") || pathname.startsWith("/admin");

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`${isDashboardRoute ? "sticky" : "fixed"} top-0 left-0 right-0 z-50 border-b border-border bg-background/10 backdrop-blur-md`}
    >
      <div className="px-4 mx-auto">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2"
            >
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
                EduPlatform
              </span>
            </motion.div>
          </Link>

          {/* Desktop Menu */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="hidden md:flex items-center gap-8"
          >
            {/* {!user && (
              <>
                <a
                  href="/#hero"
                  className="hover:text-primary transition-all duration-200 hover:scale-125"
                >
                  Hero
                </a>
                <a
                  href="/#courses"
                  className="hover:text-primary transition-all duration-200 hover:scale-125"
                >
                  Courses
                </a>
                <a
                  href="/#features"
                  className="hover:text-primary transition-all duration-200 hover:scale-125"
                >
                  Features
                </a>

                <a
                  href="/#pricing"
                  className="hover:text-primary transition-all duration-200 hover:scale-125"
                >
                  Pricing
                </a>

                <a
                  href="/#contact"
                  className="hover:text-primary transition-all duration-200 hover:scale-125"
                >
                  Contact Us
                </a>
              </>
            )} */}

            {user && (
              <div className="flex items-center gap-6">
                {roleLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
                {user.role === UserRole.INSTRUCTOR &&
                  pathname === "/instructor" && (
                    <Button
                      className="bg-gradient-primary transition-opacity hover:opacity-90"
                      onClick={handleCreateCourse}
                      disabled={isCreateCoursePending}
                    >
                      {isCreateCoursePending ? (
                        <>
                          <Loader className="animate-spin" />
                          Creating course
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Create course
                        </>
                      )}
                    </Button>
                  )}
              </div>
            )}

            <div>
              {!user && (
                <Link
                  href={`/teaching`}
                  // href={`${SIGNUP_ROUTE}&mode=${UserRole.INSTRUCTOR}`}
                  className="hover:underline"
                >
                  Teach on Learnify
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="">
                <ThemeModeToggle />
              </div>
              {!user ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => router.push(LOGIN_ROUTE)}
                  >
                    Log In
                  </Button>
                  <Button
                    onClick={() => {
                      router.push(`${SIGNUP_ROUTE}&mode=${UserRole.STUDENT}`);
                    }}
                  >
                    Sign Up
                  </Button>
                </>
              ) : (
                <div className="px-2">
                  <UserAvatarDropdownMenu
                    user={user}
                    isAvatarMenuOpen={isDesktopAvatarMenuOpen}
                    setIsOpenAvatarMenuOpen={setIsDesktopAvatarMenuOpen}
                  />
                </div>
              )}
            </div>
          </motion.div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pt-4 pb-2"
          >
            <div className="flex flex-col gap-4">
              {!user ? (
                <>
                  <a
                    href="/#hero"
                    className="hover:text-primary transition-all duration-200 hover:scale-125"
                  >
                    Hero
                  </a>
                  <a
                    href="/#features"
                    className="hover:text-primary transition-all duration-200 hover:scale-125"
                  >
                    Features
                  </a>
                  <a
                    href="/#courses"
                    className="hover:text-primary transition-all duration-200 hover:scale-125"
                  >
                    Courses
                  </a>
                </>
              ) : (
                <>
                  {roleLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="text-foreground transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {user.role === UserRole.INSTRUCTOR &&
                    pathname === "/instructor" && (
                      <Button
                        onClick={handleCreateCourse}
                        disabled={isCreateCoursePending}
                      >
                        {isCreateCoursePending
                          ? "Creating course..."
                          : "Create course"}
                      </Button>
                    )}
                </>
              )}
              <ThemeModeToggle />

              {!user ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      router.push(LOGIN_ROUTE);
                    }}
                    className="hover:text-white transition-all duration-200"
                  >
                    Log In
                  </Button>
                  <Button
                    onClick={() =>
                      router.push(`${SIGNUP_ROUTE}&mode=${UserRole.STUDENT}`)
                    }
                  >
                    Sign Up
                  </Button>
                </>
              ) : (
                <div>
                  <UserAvatarDropdownMenu
                    user={user}
                    isAvatarMenuOpen={isMobileAvatarMenuOpen}
                    setIsOpenAvatarMenuOpen={setIsMobileAvatarMenuOpen}
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;

// "use client";

// import { motion } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import { BookOpen, Menu, X } from "lucide-react";
// import { useState } from "react";
// import { ThemeModeToggle } from "@/components/Theme/theme-toggle";
// import { useRouter } from "next/navigation";
// import { LOGIN_ROUTE, SIGNUP_ROUTE } from "@/utils/routes";

// const Navbar = () => {
//   const router = useRouter();
//   const [isOpen, setIsOpen] = useState(false);

//   return (
//     <motion.nav
//       initial={{ y: -100 }}
//       animate={{ y: 0 }}
//       transition={{ duration: 0.5 }}
//       className="fixed top-0 left-0 right-0 z-50 bg-background/10 backdrop-blur-md border-b border-border"
//     >
//       <div className=" mx-auto px-4 py-4">
//         <div className="flex items-center justify-between">
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//             className="flex items-center gap-2"
//           >
//             <BookOpen className="h-8 w-8 text-primary" />
//             <span className="text-2xl font-bold bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
//               EduPlatform
//             </span>
//           </motion.div>

//           {/* Desktop Menu */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.3 }}
//             className="hidden md:flex items-center gap-8"
//           >
//             <a
//               href="#features"
//               className="hover:text-accent transition-all duration-200 hover:scale-110"
//             >
//               Features
//             </a>
//             <a
//               href="#courses"
//               className="text-foreground hover:text-primary transition-colors"
//             >
//               Courses
//             </a>
//             <a
//               href="#pricing"
//               className="text-foreground hover:text-primary transition-colors"
//             >
//               Pricing
//             </a>
//             <div className="flex items-center gap-2">
//               <div>
//                 <ThemeModeToggle />
//               </div>
//               <Button
//                 variant="outline"
//                 onClick={() => router.push(LOGIN_ROUTE)}
//                 className="hover:text-white transition-all duration-200"
//               >
//                 Log In
//               </Button>
//               <Button onClick={() => router.push(SIGNUP_ROUTE)}>Sign Up</Button>
//             </div>
//             {/* <Button className="bg-linear-to-r bg-primary to-accent">
//               Get Started
//             </Button> */}
//           </motion.div>

//           {/* Mobile Menu Button */}
//           <button
//             className="md:hidden text-foreground"
//             onClick={() => setIsOpen(!isOpen)}
//           >
//             {isOpen ? <X size={24} /> : <Menu size={24} />}
//           </button>
//         </div>

//         {/* Mobile Menu */}
//         {isOpen && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: "auto" }}
//             exit={{ opacity: 0, height: 0 }}
//             className="md:hidden pt-4 pb-2 text-center"
//           >
//             <div className="flex flex-col gap-4">
//               <a
//                 href="#features"
//                 className="text-foreground hover:text-primary transition-colors"
//               >
//                 Features
//               </a>
//               <a
//                 href="#courses"
//                 className="text-foreground hover:text-primary transition-colors"
//               >
//                 Courses
//               </a>
//               <a
//                 href="#pricing"
//                 className="text-foreground hover:text-primary transition-colors"
//               >
//                 Pricing
//               </a>

//               <Button
//                 variant="outline"
//                 onClick={() => router.push(LOGIN_ROUTE)}
//                 className="hover:text-white transition-all duration-200"
//               >
//                 Log In
//               </Button>
//               <Button onClick={() => router.push(SIGNUP_ROUTE)}>Sign Up</Button>
//             </div>
//           </motion.div>
//         )}
//       </div>
//     </motion.nav>
//   );
// };

// export default Navbar;
