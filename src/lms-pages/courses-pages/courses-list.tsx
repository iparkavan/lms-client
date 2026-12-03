"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, Clock, Users, Search } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Course } from "@/types/course-types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useUserInfoStore } from "@/store/userInfo-store";
import { getInitialConverter } from "@/utils/initial-converter";

const levels = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const sortOptions = [
  "Most Popular",
  "Highest Rated",
  "Newest",
  "Price: Low to High",
  "Price: High to Low",
];

const CourseList = ({
  courses,
  error,
}: {
  courses: Course[];
  error: string;
}) => {
  const { user } = useUserInfoStore();

  const initial = getInitialConverter(user?.name || "Guest");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedLevel, setSelectedLevel] = useState("All Levels");
  const [sortBy, setSortBy] = useState("Most Popular");
  const categoryOptions = [
    "All Categories",
    ...new Set(
      courses
        .map((course) => course.category?.name)
        .filter((name): name is string => Boolean(name)),
    ),
  ];
  const visibleCourses = courses
    .filter(
      (course) =>
        selectedCategory === "All Categories" ||
        course.category?.name === selectedCategory,
    )
    .filter(
      (course) =>
        selectedLevel === "All Levels" ||
        course.level === selectedLevel.toUpperCase(),
    )
    .filter((course) =>
      `${course.title} ${course.instructor?.user?.name ?? ""}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "Price: Low to High") return a.price - b.price;
      if (sortBy === "Price: High to Low") return b.price - a.price;
      if (sortBy === "Newest")
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      if (sortBy === "Highest Rated")
        return b.instructor.rating - a.instructor.rating;
      return b._count.enrollments - a._count.enrollments;
    });

  return (
    <section id={"courses"} className="min-h-screen bg-background">
      {user && (
        <section className="pt-22 container mx-auto">
          <div className="flex items-center gap-4 justify-center sm:justify-start px-4">
            <Avatar className="h-14 w-14">
              {/* <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" /> */}
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl md:text-2xl font-semibold">
                Welcome Back, {user?.name}
              </h2>
            </div>
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className="pt-6 pb-6">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Explore Our{" "}
              <span className="bg-linear-to-r from-primary to-accent bg-clip-text text-transparent">
                Course Catalog
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Learn from industry experts and advance your career with our
              comprehensive courses.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-3xl mx-auto"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for courses..."
                className="pl-12 h-14 text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4 items-center">
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {error && (
            <div className="text-red-500 w-full dark:bg-red-100/10 bg-red-100 p-3 rounded mb-4">
              Failed to load courses — showing fallback.
              <br />
              <small>{error}</small>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 gap-6">
            {visibleCourses.length > 0 ? (
              visibleCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ y: -8 }}
                >
                  <Link href={`/courses/${course.slug}`}>
                    <Card className="h-full overflow-hidden group p-0 pb-6 cursor-pointer border-border hover:border-primary/50 transition-all duration-300 hover:shadow-medium">
                      <div className="relative aspect-video w-full overflow-hidden bg-muted">
                        {course.thumbnail ? (
                          <Image
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                            src={course.thumbnail}
                            alt={course.title}
                            className="object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-full items-center justify-center bg-linear-to-br from-primary/15 via-muted to-accent/20"
                          >
                            <span className="text-4xl font-bold text-primary/40">
                              {course.title.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        {course && (
                          <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground border-0">
                            Popular
                          </Badge>
                        )}
                      </div>

                      <CardHeader className="space-y-1">
                        <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                          {course.title}
                        </CardTitle>
                        <CardDescription className="text-sm ">
                          {course.instructor.user.name}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-sm">
                              {course.instructor.rating.toFixed(1)}
                            </span>
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < Math.round(course.instructor.rating)
                                      ? "fill-accent text-accent"
                                      : "text-muted-foreground"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            ({course._count.reviews.toLocaleString()})
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{course?.totalDuration}</span>
                          </div>
                          {course._count.enrollments && (
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>
                                {(course._count.enrollments / 1000).toFixed(0)}K
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold">
                              {course.price.toLocaleString(undefined, {
                                style: "currency",
                                currency: "INR",
                              })}
                            </span>
                            <span className="text-sm text-muted-foreground line-through">
                              {course.originalPrice.toLocaleString(undefined, {
                                style: "currency",
                                currency: "INR",
                              })}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {course.level.toLowerCase()}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))
            ) : (
              <p className="col-span-full py-12 text-center text-muted-foreground">
                {error
                  ? "Courses are temporarily unavailable. Please try again later."
                  : "No courses match your filters."}
              </p>
            )}
          </div>
        </div>
      </section>
    </section>
  );
};

export default CourseList;
