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
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import type { CategoriesResponse, CoursesResponse } from "@/types/course-types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useUserInfoStore } from "@/store/userInfo-store";
import { getInitialConverter } from "@/utils/initial-converter";
import axiosClient from "@/utils/axios-client";
import { Button } from "@/components/ui/button";

const levels = [
  { label: "All Levels", value: "all" },
  { label: "Beginner", value: "BEGINNER" },
  { label: "Intermediate", value: "INTERMEDIATE" },
  { label: "Advanced", value: "ADVANCED" },
];
const sortOptions = [
  { label: "Most Popular", value: "popular" },
  { label: "Highest Rated", value: "rating" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];
const emptyCourseResponse: CoursesResponse = {
  courses: [],
  pagination: {
    currentPage: 1,
    pageSize: 12,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

const CourseList = ({
  initialResponse: response = emptyCourseResponse,
  categories: categoryData = [],
  error,
}: {
  initialResponse?: CoursesResponse;
  categories?: CategoriesResponse["categories"];
  error: string;
}) => {
  const initialResponse = response ?? emptyCourseResponse;
  const categories = Array.isArray(categoryData) ? categoryData : [];
  const { user } = useUserInfoStore();

  const initial = getInitialConverter(user?.name || "Guest");

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [urlStateReady, setUrlStateReady] = useState(false);

  useEffect(() => {
    const syncFiltersFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const urlSearch = params.get("search") ?? "";
      const urlCategory = params.get("category") ?? "all";
      const urlLevel = params.get("level") ?? "all";
      const urlSort = params.get("sortBy") ?? "popular";
      const parsedPage = Number(params.get("page"));
      const parsedPageSize = Number(params.get("pageSize"));
      const parsedMinPrice = Number(params.get("minPrice"));
      const parsedMaxPrice = Number(params.get("maxPrice"));

      setSearchQuery(urlSearch);
      setDebouncedSearch(urlSearch.trim());
      setSelectedCategory(urlCategory);
      setSelectedLevel(
        levels.some((level) => level.value === urlLevel) ? urlLevel : "all",
      );
      setSortBy(
        sortOptions.some((option) => option.value === urlSort)
          ? urlSort
          : "popular",
      );
      setCurrentPage(
        Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1,
      );
      setPageSize(
        Number.isInteger(parsedPageSize) && parsedPageSize > 0
          ? Math.min(parsedPageSize, 50)
          : 12,
      );
      setMinPrice(
        params.has("minPrice") &&
          Number.isFinite(parsedMinPrice) &&
          parsedMinPrice >= 0
          ? parsedMinPrice
          : undefined,
      );
      setMaxPrice(
        params.has("maxPrice") &&
          Number.isFinite(parsedMaxPrice) &&
          parsedMaxPrice >= 0
          ? parsedMaxPrice
          : undefined,
      );
      setUrlStateReady(true);
    };

    syncFiltersFromUrl();
    window.addEventListener("popstate", syncFiltersFromUrl);
    return () => window.removeEventListener("popstate", syncFiltersFromUrl);
  }, []);

  useEffect(() => {
    if (!urlStateReady) return;
    const timeoutId = window.setTimeout(
      () => setDebouncedSearch(searchQuery.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [searchQuery, urlStateReady]);

  useEffect(() => {
    if (!urlStateReady) return;
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (selectedLevel !== "all") params.set("level", selectedLevel);
    params.set("sortBy", sortBy);
    params.set("page", String(currentPage));
    params.set("pageSize", String(pageSize));
    if (minPrice !== undefined) params.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) params.set("maxPrice", String(maxPrice));

    const query = params.toString();
    if (query !== window.location.search.slice(1)) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${query}${window.location.hash}`,
      );
    }
  }, [
    currentPage,
    debouncedSearch,
    maxPrice,
    minPrice,
    pageSize,
    selectedCategory,
    selectedLevel,
    sortBy,
    urlStateReady,
  ]);

  const isInitialQuery =
    urlStateReady &&
    debouncedSearch === "" &&
    selectedCategory === "all" &&
    selectedLevel === "all" &&
    sortBy === "popular" &&
    currentPage === 1 &&
    pageSize === 12 &&
    minPrice === undefined &&
    maxPrice === undefined;
  const coursesQuery = useQuery({
    queryKey: [
      "courses",
      debouncedSearch,
      selectedCategory,
      selectedLevel,
      sortBy,
      currentPage,
      pageSize,
      minPrice,
      maxPrice,
    ],
    queryFn: async () => {
      const params = {
        search: debouncedSearch || undefined,
        category: selectedCategory === "all" ? undefined : selectedCategory,
        level: selectedLevel === "all" ? undefined : selectedLevel,
        sortBy,
        page: currentPage,
        pageSize,
        minPrice,
        maxPrice,
      };
      const response = await axiosClient.get<CoursesResponse>("/courses", {
        params,
      });
      return response.data;
    },
    enabled: urlStateReady,
    initialData: isInitialQuery ? initialResponse : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const visibleCourses = Array.isArray(coursesQuery.data?.courses)
    ? coursesQuery.data.courses
    : Array.isArray(initialResponse.courses)
      ? initialResponse.courses
      : [];
  const pagination =
    coursesQuery.data?.pagination ??
    initialResponse.pagination ??
    emptyCourseResponse.pagination;
  const categoryOptions =
    categories.length > 0
      ? categories
      : (initialResponse.facets?.categories ?? []);
  const fetchError = coursesQuery.isError
    ? coursesQuery.error instanceof Error
      ? coursesQuery.error.message
      : "Could not load courses. Please try again."
    : error;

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
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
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
                onValueChange={(value) => {
                  setSelectedCategory(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categoryOptions.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedLevel}
                onValueChange={(value) => {
                  setSelectedLevel(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Select
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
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
          {fetchError && (
            <div className="text-red-500 w-full dark:bg-red-100/10 bg-red-100 p-3 rounded mb-4">
              Failed to load courses — showing fallback.
              <br />
              <small>{fetchError}</small>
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
                          <Badge className="absolute top-3 left-3 border-0 bg-accent text-white transition-colors duration-200">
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
                {fetchError
                  ? "Courses are temporarily unavailable. Please try again later."
                  : "No courses match your filters."}
              </p>
            )}
          </div>
          <div className="mt-8 flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {pagination.totalItems.toLocaleString()} courses
              {pagination.totalPages > 0 && (
                <span>
                  {" "}
                  · Page {pagination.currentPage} of {pagination.totalPages}
                </span>
              )}
            </p>
            {pagination.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    !pagination.hasPreviousPage || coursesQuery.isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage || coursesQuery.isFetching}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </section>
  );
};

export default CourseList;
