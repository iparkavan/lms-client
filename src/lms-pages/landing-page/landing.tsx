"use client";

import CourseList from "../courses-pages/courses-list";
import Hero from "./Hero";
import Features from "./Features";
import Courses from "./Courses";
import { useUserInfoStore } from "@/store/userInfo-store";
import type { CategoriesResponse, CoursesResponse } from "@/types/course-types";
import Contact from "./contacts";
import CTA from "./CTA";
import Pricing from "./pricing";

const LandingPage = ({
  courseResponse,
  categories,
  error,
}: {
  courseResponse: CoursesResponse;
  categories: CategoriesResponse["categories"];
  error: string;
}) => {
  const { user } = useUserInfoStore();

  return (
    <div>
      {!user && (
        <>
          <Hero />
        </>
      )}
      <CourseList initialResponse={courseResponse} categories={categories} error={error} />
      {!user && (
        <>
          {/* <Courses /> */}
          <Features />
          <Pricing />
          <CTA />
          <Contact />
        </>
      )}
    </div>
  );
};

export default LandingPage;
