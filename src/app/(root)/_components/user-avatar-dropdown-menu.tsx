import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserInfoStore } from "@/store/userInfo-store";
import { ACCESS_TOKEN } from "@/utils/contants";
import type { UserRoleType } from "@/utils/contants";
import { getInitialConverter } from "@/utils/initial-converter";
import { LOGIN_ROUTE } from "@/utils/routes";
import type { UserInfoProfileType } from "@/types/auth-types";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

type UserAvatarDropdownMenuProps = {
  user: UserInfoProfileType;
  isAvatarMenuOpen: boolean;
  setIsOpenAvatarMenuOpen: (value: boolean) => void;
};

const roleLinks: Record<UserRoleType, { label: string; href: string }[]> = {
  STUDENT: [{ label: "Explore courses", href: "/#courses" }],
  INSTRUCTOR: [
    { label: "Instructor dashboard", href: "/instructor" },
    { label: "My courses", href: "/instructor/courses" },
  ],
  ADMIN: [{ label: "Admin dashboard", href: "/admin" }],
};

export function UserAvatarDropdownMenu({
  user,
  isAvatarMenuOpen,
  setIsOpenAvatarMenuOpen,
}: UserAvatarDropdownMenuProps) {
  const initial = getInitialConverter(user.name || "Guest");
  const clearUser = useUserInfoStore((state) => state.clearUser);
  const router = useRouter();

  const logoutHandler = () => {
    Cookies.remove(ACCESS_TOKEN, { path: "/" });
    clearUser();
    router.push(LOGIN_ROUTE);
  };

  return (
    <DropdownMenu
      open={isAvatarMenuOpen}
      onOpenChange={setIsOpenAvatarMenuOpen}
      modal={false}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Avatar>
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="end" sideOffset={12}>
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <p className="text-xs text-muted-foreground">
                {user.role.toLowerCase()}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />
        {roleLinks[user.role].map((item) => (
          <DropdownMenuItem
            key={item.href}
            onSelect={() => router.push(item.href)}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logoutHandler}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
