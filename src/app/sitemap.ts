import type { MetadataRoute } from "next";
import type { CoursesResponse } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import { getApiBaseUrl, getSiteUrl } from "@/utils/server-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = await getSiteUrl();
  const apiUrl = getApiBaseUrl();
  const pageSize = 50;
  const fetchCoursePage = (page: number) => safeFetch<CoursesResponse>(
    `${apiUrl}/courses?${new URLSearchParams({ page: String(page), pageSize: String(pageSize) })}`,
    { next: { revalidate: 3600 } },
    {
      courses: [],
      pagination: {
        currentPage: 1,
        pageSize,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
      facets: { categories: [] },
    },
  );
  const { data: firstPage } = await fetchCoursePage(1);
  const courses = [...firstPage.courses];

  for (let start = 2; start <= firstPage.pagination.totalPages; start += 5) {
    const pages = Array.from(
      { length: Math.min(5, firstPage.pagination.totalPages - start + 1) },
      (_, index) => start + index,
    );
    const results = await Promise.all(pages.map(fetchCoursePage));
    for (const result of results) courses.push(...result.data.courses);
  }

  return [
    {
      url: siteUrl.toString(),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...courses.map((course) => ({
      url: new URL(`/courses/${encodeURIComponent(course.slug)}`, siteUrl).toString(),
      lastModified: new Date(course.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
