"use client";

import { isAxiosError } from "axios";
import Cookies from "js-cookie";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod/v3";
import { toast } from "sonner";
import { adminLogin } from "@/apis/admin-auth-api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useUserInfoStore } from "@/store/userInfo-store";
import { ACCESS_TOKEN } from "@/utils/contants";

const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(225),
  password: z.string().min(1, "Enter your password").max(128),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

const getLoginErrorMessage = (error: unknown) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ||
      "Unable to sign in. Check your email and password."
    );
  }
  return error instanceof Error
    ? error.message
    : "Unable to sign in. Check your email and password.";
};

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useUserInfoStore((state) => state.setUser);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: adminLogin,
    onSuccess: (result) => {
      if (result.user.role !== "ADMIN") {
        toast.error("This account does not have admin access.");
        return;
      }

      Cookies.set(ACCESS_TOKEN, result.token, {
        sameSite: "lax",
        secure: window.location.protocol === "https:",
      });
      setUser({
        ...result.user,
        studentProfile: null,
        instructorProfile: false,
      });

      const requestedPath = searchParams.get("redir");
      const destination =
        requestedPath?.startsWith("/admin") && !requestedPath.startsWith("//")
          ? requestedPath
          : "/admin";
      router.replace(destination);
      router.refresh();
    },
    onError: (error: unknown) => toast.error(getLoginErrorMessage(error)),
  });

  const onSubmit = (values: AdminLoginFormValues) => {
    loginMutation.mutate(values);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted/30 px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-primary/5 md:grid-cols-[1fr_1.05fr]">
        <section className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground md:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary-foreground/15 p-2.5">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-xl font-semibold">Learnify</span>
          </div>
          <div className="max-w-sm">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5" /> ADMIN CONSOLE
            </div>
            <h1 className="text-4xl font-semibold leading-tight">
              A clearer view of the learning experience.
            </h1>
            <p className="mt-4 leading-7 text-primary-foreground/75">
              Sign in to review courses and manage the Learnify platform.
            </p>
          </div>
          <p className="text-sm text-primary-foreground/65">
            Secure access for Learnify administrators
          </p>
        </section>

        <section className="flex items-center p-5 sm:p-9 md:p-12">
          <Card className="w-full border-0 bg-transparent shadow-none">
            <CardHeader className="space-y-3 px-0 pb-7">
              <div className="mb-1 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary md:hidden">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-primary">
                  ADMIN SIGN IN
                </p>
                <CardTitle className="text-3xl tracking-tight">
                  Welcome back
                </CardTitle>
              </div>
              <CardDescription className="text-sm leading-6">
                Use your administrator account to continue to the dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-5"
                  noValidate
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email address</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            autoComplete="username"
                            placeholder="admin@example.com"
                            maxLength={225}
                            className="h-11 rounded-xl"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type={showPassword ? "text" : "password"}
                              autoComplete="current-password"
                              placeholder="Enter your password"
                              maxLength={128}
                              className="h-11 rounded-xl pr-11"
                              {...field}
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword((value) => !value)}
                            className="absolute right-1 top-1 h-9 w-9 text-muted-foreground hover:bg-transparent hover:text-foreground"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <FormDescription className="sr-only">
                          Enter the password for your admin account.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {loginMutation.isError && (
                    <p role="alert" className="text-sm text-destructive">
                      {getLoginErrorMessage(loginMutation.error)}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={loginMutation.isPending}
                    className="h-11 w-full rounded-xl"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign in to admin
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </Form>
              <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
                Admin access is limited to authorized Learnify administrators.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
