"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  return (
    <div>
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-3xl font-bold mb-4 text-red-600">
          Something went wrong
        </h1>
        <p className="mb-6 text-muted-foreground">
          We couldn’t load this page. Please try again.
        </p>
        <Button onClick={reset}>
          Try again
        </Button>
        <Button variant="link" onClick={() => router.push("/")}>
          Go to home
        </Button>
      </div>
    </div>
  );
}
