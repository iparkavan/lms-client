import InstructorDashboard from "@/lms-pages/instructor/instructor-dashboard";
import type { Course } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/utils/server-config";

const page = async () => {
  const cookie = (await cookies()).toString();
  const { data: courses } = await safeFetch<{ instructorCourse: Course[] }>(
    `${getApiBaseUrl()}/courses/get-instructor-courses`,
    {
      headers: {
        Cookie: cookie,
      },
      cache: "no-store",
    },
    { instructorCourse: [] },
  );

  return (
    <div className="min-h-screen bg-background">
      <InstructorDashboard initialCourses={courses.instructorCourse} />
    </div>
  );
};

export default page;
