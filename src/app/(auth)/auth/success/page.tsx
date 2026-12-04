import { Suspense } from "react";
import type { Metadata } from "next";
import GoogleSuccess from "../../_components/google-success";

export const metadata: Metadata = { title: "Signing you in" };

const page = () => {
  return (
    <Suspense>
      <GoogleSuccess />
    </Suspense>
  );
};

export default page;
