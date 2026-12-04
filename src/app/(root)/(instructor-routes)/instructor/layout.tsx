import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instructor dashboard",
  robots: { index: false, follow: false },
};

export default function InstructorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="">
      <div className="container mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
