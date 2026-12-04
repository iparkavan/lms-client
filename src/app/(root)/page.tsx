import HeadFootLayout from "@/components/common/head-foot-layout";
import LandingPage from "@/lms-pages/landing-page/landing";
import type { CategoriesResponse, CoursesResponse } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import type { Metadata } from "next";
import { getApiBaseUrl } from "@/utils/server-config";

export const metadata: Metadata = {
  title: "Online Courses to Build Practical Skills | Eduplatform",
  description:
    "Explore expert-led online courses, build in-demand skills, and learn at your own pace with Learnify.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Online Courses to Build Practical Skills | Learnify",
    description:
      "Explore expert-led online courses, build in-demand skills, and learn at your own pace with Learnify.",
    url: "/",
  },
};

const defaultPagination: CoursesResponse["pagination"] = {
  currentPage: 1,
  pageSize: 12,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function normalizeCourseResponse(response: unknown): CoursesResponse {
  if (Array.isArray(response)) {
    return {
      courses: response as CoursesResponse["courses"],
      pagination: {
        ...defaultPagination,
        totalItems: response.length,
        totalPages: response.length > 0 ? 1 : 0,
      },
    };
  }
  if (!response || typeof response !== "object") {
    return { courses: [], pagination: defaultPagination };
  }

  const candidate = response as Partial<CoursesResponse>;
  const pagination: Partial<CoursesResponse["pagination"]> =
    candidate.pagination && typeof candidate.pagination === "object"
      ? candidate.pagination
      : {};
  return {
    courses: Array.isArray(candidate.courses) ? candidate.courses : [],
    pagination: {
      currentPage:
        typeof pagination?.currentPage === "number"
          ? pagination.currentPage
          : defaultPagination.currentPage,
      pageSize:
        typeof pagination?.pageSize === "number"
          ? pagination.pageSize
          : defaultPagination.pageSize,
      totalItems:
        typeof pagination?.totalItems === "number"
          ? pagination.totalItems
          : defaultPagination.totalItems,
      totalPages:
        typeof pagination?.totalPages === "number"
          ? pagination.totalPages
          : defaultPagination.totalPages,
      hasNextPage:
        typeof pagination?.hasNextPage === "boolean"
          ? pagination.hasNextPage
          : defaultPagination.hasNextPage,
      hasPreviousPage:
        typeof pagination?.hasPreviousPage === "boolean"
          ? pagination.hasPreviousPage
          : defaultPagination.hasPreviousPage,
    },
    facets:
      candidate.facets && Array.isArray(candidate.facets.categories)
        ? candidate.facets
        : undefined,
  };
}

export default async function Home() {
  const API_URL = getApiBaseUrl();
  const [courseResult, categoryResult] = await Promise.all([
    safeFetch<unknown>(
      `${API_URL}/courses`,
      { cache: "no-store" },
      { courses: [], pagination: defaultPagination },
    ),
    safeFetch<CategoriesResponse>(
      `${API_URL}/categories`,
      { next: { revalidate: 3600 } },
      { categories: [] },
    ),
  ]);

  const courseResponse = normalizeCourseResponse(courseResult.data);
  const apiCategories = Array.isArray(categoryResult.data?.categories)
    ? categoryResult.data.categories
    : [];
  const categories =
    apiCategories.length > 0
      ? apiCategories
      : (courseResponse.facets?.categories ?? []);

  return (
    <div className="min-h-screen">
      <HeadFootLayout>
        <LandingPage
          courseResponse={courseResponse}
          categories={categories}
          error={courseResult.error ?? ""}
        />
      </HeadFootLayout>
    </div>
  );
}
