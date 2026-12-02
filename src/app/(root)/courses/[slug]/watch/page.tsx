import VideoPlayer from "@/lms-pages/video-player-page";
import { Course } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import { notFound } from "next/navigation";
import React from "react";

interface WatchPageProps {
  params: { slug: string };
}

const page = async ({ params }: WatchPageProps) => {
  const { slug } = await params;
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const { data: course, error } = await safeFetch<Course>(
    `${API_URL}/courses/${slug}`,
    { cache: "no-store" },
    {} as Course,
  );
  if (error || !course.id) notFound();
  return (
    <div>
      <VideoPlayer course={course} />
    </div>
  );
};

export default page;
