import React from "react";
import type { Metadata } from "next";
import TeachingInstructionPage from "../_components/teaching-instruction-page";

const description =
  "Share your expertise with learners around the world. Learn how to create and publish a course on Learnify.";

export const metadata: Metadata = {
  title: "Teach on Learnify",
  description,
  alternates: { canonical: "/teaching" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Teach on Learnify",
    description,
    url: "/teaching",
  },
};

const page = () => {
  return (
    <div>
      <TeachingInstructionPage />
    </div>
  );
};

export default page;
