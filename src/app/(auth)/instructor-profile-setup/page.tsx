import type { Metadata } from "next";
import InstructorProfileSetup from "@/lms-pages/instructor/instructor-profile-setup";

export const metadata: Metadata = { title: "Set up your instructor profile" };

const page = () => {
  return (
    <div>
      <InstructorProfileSetup />
    </div>
  );
};

export default page;
