import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import CourseDetails from "@/lms-pages/courses-pages/course-details";
import Footer from "@/lms-pages/landing-page/Footer";
import type { Course } from "@/types/course-types";
import { safeFetch } from "@/utils/safe-fetch";
import { getApiBaseUrl, getSiteUrl } from "@/utils/server-config";

interface CoursePageProps {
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

function getDescription(course: Course) {
  const text = course.seoDescription || course.subtitle || course.description || "";
  const cleanText = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return cleanText.slice(0, 160) || `${course.title} online course on Learnify.`;
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: "Course not found", robots: { index: false, follow: false } };

  const title = course.seoTitle || course.title;
  const description = getDescription(course);
  const keywords = course.seoKeywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const image = course.metaImage || course.thumbnail || undefined;
  const url = `/courses/${encodeURIComponent(course.slug)}`;

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: image ? [{ url: image, alt: course.title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  const courseUrl = new URL(
    `/courses/${encodeURIComponent(course.slug)}`,
    await getSiteUrl(),
  ).toString();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: getDescription(course),
    provider: {
      "@type": "Organization",
      name: "Learnify",
    },
    instructor: course.instructor?.user?.name
      ? { "@type": "Person", name: course.instructor.user.name }
      : undefined,
    image: course.metaImage || course.thumbnail || undefined,
    educationalLevel: course.level,
    inLanguage: "en",
    offers: {
      "@type": "Offer",
      price: course.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <CourseDetails course={course} />
      <Footer />
    </>
  );
}
