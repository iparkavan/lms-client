import VideoPlayer from "@/lms-pages/video-player-page";
import type { Course } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";
import { getApiBaseUrl } from "@/utils/server-config";

interface WatchPageProps {
  params: Promise<{ slug: string }>;
}

const getCourse = cache(async (slug: string) => {
  const { data, error } = await safeFetch<Course | null>(
    `${getApiBaseUrl()}/courses/${encodeURIComponent(slug)}`,
    { next: { revalidate: 300 } },
    null,
  );

  return error ? null : data;
});

export async function generateMetadata({
  params,
}: WatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);

  return {
    title: course ? `Course: ${course.title}` : "Course video player",
    robots: { index: false, follow: false },
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return <VideoPlayer course={course} />;
}
