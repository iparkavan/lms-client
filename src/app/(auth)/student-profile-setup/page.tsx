import type { Metadata } from "next";
import StudentProfileForms from "../../../lms-pages/student-profile-page";

export const metadata: Metadata = { title: "Set up your student profile" };

const page = () => {
  return (
    <div>
      <StudentProfileForms />
    </div>
  );
};

export default page;
