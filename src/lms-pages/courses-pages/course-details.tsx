"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Star,
  Users,
  Clock,
  Award,
  Globe,
  PlayCircle,
  CheckCircle,
  BookOpen,
  Target,
  Heart,
  Share2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import RazorpayButton from "@/components/RazorPay/razorpay-button";
import { Course } from "@/types/course-types";
import {
  getDiscountPercentage,
  getInitialConverter,
} from "@/utils/initial-converter";
import { useGetEnrollmentStatus } from "@/hooks/enrollment-hook";

interface CourseDetailsProps {
  course: Course;
}

const CourseDetails: React.FC<CourseDetailsProps> = ({ course }) => {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  const nameInitials = getInitialConverter(course.instructor.user.name);
  const discountPercentage = getDiscountPercentage(
    course.price,
    course.originalPrice,
  );

  const { data: isEnrollmentStatus, isPending: isEnrollmentStatusPending } =
    useGetEnrollmentStatus(course?.id);

  const learningOutcomes = course.learningObjectives ?? [];
  const requirements = course.prerequisites ?? [];
  const videoChapters = course.sections.flatMap((section) =>
    section.lectures.map((lecture) => ({
      id: lecture.id,
      title: lecture.title,
      duration: lecture.video?.duration ?? lecture.duration ?? 0,
      timestamp: 0,
      videoUrl:
        lecture.video?.streamUrl ||
        lecture.video?.originalUrl ||
        lecture.videoUrl ||
        "",
    })),
  );
  const watchHref = `/courses/${course.slug}/watch`;

  return (
    <div className="min-h-screen">
      {/* Course Header */}

      {/* Course Content */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Course Preview - Mobile */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:hidden relative aspect-video rounded-lg overflow-hidden mb-6 order-1 cursor-pointer group"
                  onClick={() => router.push(watchHref)}
                >
                  <Image
                    fill
                    src={
                      course.thumbnail ||
                      course.metaImage ||
                      "/images/maxskill-1024.jpeg"
                    }
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  {/* <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/30 transition-colors">
                <Button size="lg" className="h-16 w-16 rounded-full">
                  <PlayCircle className="h-8 w-8" />
                </Button>
              </div> */}
                </motion.div>

                {/* Left Content */}
                <div className="lg:col-span-2 order-2">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    {course.category?.name && (
                      <Badge className="mb-4" variant="secondary">
                        {course.category.name}
                      </Badge>
                    )}
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                      {course.title}
                    </h1>
                    <p className="text-xl text-muted-foreground mb-6">
                      {course.subtitle}
                    </p>

                    {/* Course Stats */}
                    <div className="flex flex-wrap gap-6 mb-6">
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">
                          {course._count.reviews}
                        </span>
                        <span className="text-muted-foreground">
                          ({course._count.reviews.toLocaleString()} ratings)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-muted-foreground" />
                        <span>
                          {course._count.enrollments.toLocaleString()} students
                        </span>
                      </div>
                    </div>

                    {/* Instructor */}
                    <div className="flex items-center gap-3 mb-6">
                      <Avatar>
                        {/* <AvatarImage src={courseData.instructor.avatar} /> */}
                        <AvatarFallback>{nameInitials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Created by
                        </p>
                        <p className="font-semibold">
                          {course.instructor.user.name}
                        </p>
                      </div>
                    </div>

                    {/* Course Info */}
                    <div className="flex flex-wrap gap-3 md:gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span className="text-xs md:text-sm">
                          {course.totalDuration} minutes of video
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        <span className="text-xs md:text-sm">
                          {course.totalLectures} lectures
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        <span className="text-xs md:text-sm">
                          {course.level}
                        </span>
                      </div>
                      {course.category?.name && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span className="text-xs md:text-sm">
                            {course.category.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Purchase Action */}
                    <div className="container mx-auto p-6 sm:p-0 m-6 lg:hidden">
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold">
                              ₹{course.price}
                            </span>
                            <span className="text-lg text-muted-foreground line-through">
                              ₹{course.originalPrice}
                            </span>
                            <Badge variant="destructive">
                              {discountPercentage}% OFF
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            2 days left at this price!
                          </p>
                        </div>

                        <div className="space-y-2">
                          {/* <Button className="w-full" size="lg">
                        Add to Cart
                      </Button> */}

                          {isEnrollmentStatus?.enrolled ? (
                            <Button className="w-full" variant={"secondary"}>
                              You are already enrolled in this course
                            </Button>
                          ) : (
                            <RazorpayButton
                              courseId={course.id}
                              gateway="RAZORPAY"
                              courseTitle={course.title}
                            />
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsFavorite(!isFavorite)}
                          >
                            <Heart
                              className={`h-5 w-5 ${
                                isFavorite ? "fill-red-500 text-red-500" : ""
                              }`}
                            />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Share2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* What You'll Learn */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">What you'll learn</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {learningOutcomes.map((outcome, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="flex gap-3"
                      >
                        <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{outcome}</span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Course Content */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Course content</CardTitle>
                  <CardDescription>
                    {/* {course._count.sections} sections •{" "}
                    {courseContent.reduce((acc, s) => acc + s.lectures, 0)}{" "}
                    lectures • 42h total length */}
                    {course._count.sections} sections • {course.totalLectures}{" "}
                    lectures • {course.totalDuration} mins total length
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {course.sections.map((section, index) => {
                      // calculate section duration
                      const sectionDuration = section.lectures.reduce(
                        (acc, lec) => acc + (lec.duration || 0),
                        0,
                      );

                      return (
                        <AccordionItem
                          key={section.id}
                          value={`section-${index}`}
                        >
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <span className="font-semibold text-left">
                                {section.title}
                              </span>

                              <span className="text-sm text-muted-foreground">
                                {section._count.lectures} lectures •{" "}
                                {sectionDuration} mins
                              </span>
                            </div>
                          </AccordionTrigger>

                          <AccordionContent>
                            <div className="space-y-2 pt-2">
                              {section.lectures.map((lecture) => (
                                <div
                                  key={lecture.id}
                                  className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer"
                                >
                                  <div className="flex items-center gap-3">
                                    <PlayCircle className="h-4 w-4 text-muted-foreground" />

                                    <span className="text-sm">
                                      {lecture.title}
                                    </span>

                                    {/* Optional preview flag (if you have it) */}
                                    {/* {lecture.preview && (
                                      <Badge
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        Preview
                                      </Badge>
                                    )} */}
                                  </div>

                                  <span className="text-sm text-muted-foreground">
                                    {lecture.duration ?? 0} mins
                                  </span>
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                  {/* <Accordion type="single" collapsible className="w-full">
                    {courseContent.map((section, index) => (
                      <AccordionItem key={index} value={`section-${index}`}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-4">
                            <span className="font-semibold text-left">
                              {section.section}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {section.lectures} lectures • {section.duration}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-2">
                            {section.lessons.map((lesson, lessonIndex) => (
                              <div
                                key={lessonIndex}
                                className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-3">
                                  <PlayCircle className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">
                                    {lesson.title}
                                  </span>
                                  {lesson.preview && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      Preview
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {lesson.duration}
                                </span>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion> */}
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {requirements.map((req, index) => (
                      <li key={index} className="flex gap-3">
                        <Target className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                        <span className="text-sm">{req}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Description</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm leading-relaxed">
                  <p>{course.description}</p>
                </CardContent>
              </Card>

              {/* Instructor */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Instructor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 mb-6">
                    <Avatar className="h-24 w-24">
                      {/* <AvatarImage src={courseData.instructor.avatar} /> */}
                      <AvatarFallback>{nameInitials}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold">
                        {course.instructor.user.name}
                      </h3>
                      <p className="text-muted-foreground">
                        {course.instructor.bio}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>
                            {course.instructor.rating} Instructor Rating
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>
                            {course.instructor.totalStudents.toLocaleString()}{" "}
                            Students
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <PlayCircle className="h-4 w-4" />
                          <span>{course.instructor.totalCourses} Courses</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed">
                    {course.instructor.bio}
                  </p>
                </CardContent>
              </Card>

              {/* Student Reviews */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Student feedback</CardTitle>
                  <div className="flex items-center gap-4 mt-4">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-primary">
                        {course.instructor.rating}
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className="h-4 w-4 fill-yellow-400 text-yellow-400"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Instructor rating
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {course._count.reviews === 0
                      ? "No reviews yet."
                      : `${course._count.reviews} reviews are available.`}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Right Sidebar - Course Preview */}
            <div className="hidden lg:block order-1 lg:order-3">
              <Card className="sticky top-24 py--6">
                <div
                  className="relative aspect-video rounded-t-lg overflow-hidden cursor-pointer group"
                  onClick={() => router.push(watchHref)}
                >
                  <Image
                    fill
                    src={
                      course.thumbnail ||
                      course.metaImage ||
                      "/images/maxskill-1024.jpeg"
                    }
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/30 transition-colors">
                    <Button size="lg" className="h-16 w-16 rounded-full">
                      <PlayCircle className="h-8 w-8" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">
                          ₹{course.price}
                        </span>
                        <span className="text-lg text-muted-foreground line-through">
                          ₹{course.originalPrice}
                        </span>
                        <Badge variant="destructive">
                          {discountPercentage}% OFF
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        2 days left at this price!
                      </p>
                    </div>

                    <div className="space-y-2">
                      {/* <Button className="w-full" size="lg">
                        Add to Cart
                      </Button> */}

                      {isEnrollmentStatus?.enrolled ? (
                        <Button className="w-full" variant={"secondary"}>
                          You are already enrolled in this course
                        </Button>
                      ) : (
                        <RazorpayButton
                          courseId={course.id}
                          gateway="RAZORPAY"
                          courseTitle={course.title}
                        />
                      )}
                      {/* <Button variant="outline" className="w-full" size="lg">
                        Buy Now
                      </Button> */}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsFavorite(!isFavorite)}
                      >
                        <Heart
                          className={`h-5 w-5 ${
                            isFavorite ? "fill-red-500 text-red-500" : ""
                          }`}
                        />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Share2 className="h-5 w-5" />
                      </Button>
                    </div>

                    <div className="pt-4 border-t border-border space-y-2">
                      <p className="font-semibold mb-3">
                        This course includes:
                      </p>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <PlayCircle className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {course.totalDuration} minutes on-demand video
                          </span>
                        </div>
                        {/* <div className="flex items-center gap-2">
                          <Download className="h-4 w-4 text-muted-foreground" />
                          <span>48 downloadable resources</span>
                        </div> */}
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-muted-foreground" />
                          <span>Certificate of completion</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span>Lifetime access</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CourseDetails;
