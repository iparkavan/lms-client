"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { isAxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  getAdminCoursesQueryFn,
  reviewAdminCourseMutateFn,
  type AdminCourseItem,
  type AdminCourseStatus,
} from "@/apis/admin-course-api";
import { DataTable } from "@/components/common/data-table/data-table";
import { DataTableRowActions } from "@/components/common/data-table/data-table-row-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Users,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  BarChart3,
  Flag,
  FileText,
  RefreshCw,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const getCourseStatusBadge = (status: AdminCourseStatus) => {
  switch (status) {
    case "APPROVED":
    case "PUBLISHED":
      return (
        <Badge className="border-green-500/20 bg-green-500/10 text-green-600">
          {status === "APPROVED" ? "Approved" : "Published"}
        </Badge>
      );
    case "REJECTED":
      return <Badge variant="destructive">Rejected</Badge>;
    case "PENDING_REVIEW":
      return (
        <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-600">
          Pending Review
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          {status.toLowerCase().replaceAll("_", " ")}
        </Badge>
      );
  }
};

const getReportBadge = (status: string) => {
  switch (status) {
    case "resolved":
      return (
        <Badge className="border-green-500/20 bg-green-500/10 text-green-600">
          Resolved
        </Badge>
      );
    case "dismissed":
      return <Badge variant="secondary">Dismissed</Badge>;
    default:
      return (
        <Badge className="border-yellow-500/20 bg-yellow-500/10 text-yellow-700">
          Pending
        </Badge>
      );
  }
};

interface ContentReport {
  id: string;
  reporter_id: string | null;
  course_id: string | null;
  reason: string;
  description: string | null;
  status: string;
  resolution_notes: string | null;
  created_at: string;
}

const formatPrice = (price: number) =>
  price > 0
    ? new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(price)
    : "Free";

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const queryClient = useQueryClient();

  // Course review state
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<AdminCourseItem | null>(
    null,
  );
  const [reviewAction, setReviewAction] = useState<"APPROVED" | "REJECTED">(
    "APPROVED",
  );
  const [reviewNotes, setReviewNotes] = useState("");

  // Reports state
  const [reports] = useState<ContentReport[]>([]);
  const [reportFilter, setReportFilter] = useState("all");
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ContentReport | null>(
    null,
  );
  const [resolveAction, setResolveAction] = useState<"resolved" | "dismissed">(
    "resolved",
  );
  const [resolveNotes, setResolveNotes] = useState("");

  const {
    data: adminCoursesData,
    isPending: coursesLoading,
    isFetching: coursesFetching,
    refetch: refetchCourses,
  } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => getAdminCoursesQueryFn(),
  });

  const reviewMutation = useMutation({
    mutationFn: reviewAdminCourseMutateFn,
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.status === "APPROVED"
          ? "Course approved and published."
          : "Course rejected and returned to instructor.",
      );
      setReviewDialogOpen(false);
      setSelectedCourse(null);
      setReviewNotes("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin-course-review-queue"],
        }),
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
      ]);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update course status."));
    },
  });

  const courses = useMemo(
    () => adminCoursesData?.courses ?? [],
    [adminCoursesData?.courses],
  );

  const filteredCourses = useMemo(
    () =>
      courses.filter(
        (course) => courseFilter === "all" || course.status === courseFilter,
      ),
    [courses, courseFilter],
  );
  const filteredReports = useMemo(
    () =>
      reports.filter(
        (report) => reportFilter === "all" || report.status === reportFilter,
      ),
    [reports, reportFilter],
  );

  const pendingReviewCourses = useMemo(
    () => courses.filter((c) => c.status === "PENDING_REVIEW"),
    [courses],
  );
  const pendingCourses =
    adminCoursesData?.stats.pending ?? pendingReviewCourses.length;
  const approvedCourses =
    adminCoursesData?.stats.published ??
    courses.filter((c) => c.status === "APPROVED" || c.status === "PUBLISHED")
      .length;
  const pendingReports = reports.filter((r) => r.status === "pending").length;
  const totalLectures = courses.reduce(
    (sum, c) => sum + c.sections.reduce((s, sec) => s + sec.lectures.length, 0),
    0,
  );
  const uniqueInstructorsCount = useMemo(
    () => new Set(courses.map((c) => c.instructor.user.id)).size,
    [courses],
  );

  const openReviewModal = (
    course: AdminCourseItem,
    action: "APPROVED" | "REJECTED" = "APPROVED",
  ) => {
    setSelectedCourse(course);
    setReviewAction(action);
    setReviewNotes("");
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = () => {
    if (!selectedCourse || reviewMutation.isPending) return;
    reviewMutation.mutate({
      courseId: selectedCourse.id,
      status: reviewAction,
      notes: reviewNotes,
    });
  };

  const courseColumns = useMemo<ColumnDef<AdminCourseItem>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Course",
        cell: ({ row }) => {
          const course = row.original;
          return (
            <div className="flex min-w-52 items-center gap-3">
              {course.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-9 w-14 shrink-0 rounded object-cover"
                />
              ) : (
                <div className="flex h-9 w-14 shrink-0 items-center justify-center rounded bg-muted">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              <div className="min-w-0">
                <p className="max-w-56 truncate font-medium text-foreground">
                  {course.title}
                </p>
                <p className="max-w-56 truncate text-xs text-muted-foreground">
                  {course.instructor?.user?.name || "Instructor"}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        id: "category",
        accessorFn: (course) => course.category?.name ?? "Uncategorized",
        header: "Category",
        cell: ({ row }) => row.original.category?.name || "—",
      },
      {
        accessorKey: "level",
        header: "Level",
        cell: ({ row }) => row.original.level || "—",
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => formatPrice(row.original.price),
      },
      {
        id: "content",
        accessorFn: (course) =>
          course.sections.reduce(
            (total, section) => total + section.lectures.length,
            0,
          ),
        header: "Content",
        cell: ({ row }) =>
          `${row.original.sections.length} sections · ${row.original.sections.reduce((total, section) => total + section.lectures.length, 0)} lectures`,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => getCourseStatusBadge(row.original.status),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) =>
          new Date(row.original.updatedAt).toLocaleDateString(),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        cell: ({ row }) => {
          const course = row.original;
          const isPendingReview = course.status === "PENDING_REVIEW";
          return (
            <DataTableRowActions
              row={course}
              actions={[
                {
                  label: "Inspect course",
                  onClick: (item) => openReviewModal(item, "APPROVED"),
                },
                ...(isPendingReview
                  ? [
                      {
                        label: "Approve & publish",
                        onClick: (item: AdminCourseItem) =>
                          reviewMutation.mutate({
                            courseId: item.id,
                            status: "APPROVED",
                          }),
                      },
                      {
                        label: "Reject",
                        onClick: (item: AdminCourseItem) =>
                          openReviewModal(item, "REJECTED"),
                      },
                    ]
                  : []),
              ]}
            />
          );
        },
      },
    ],
    [reviewMutation],
  );

  const reportColumns = useMemo<ColumnDef<ContentReport>[]>(
    () => [
      {
        accessorKey: "reason",
        header: "Reason",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.reason}</span>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <span className="block max-w-72 truncate text-muted-foreground">
            {row.original.description || "—"}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => getReportBadge(row.original.status),
      },
      {
        accessorKey: "created_at",
        header: "Date",
        cell: ({ row }) =>
          new Date(row.original.created_at).toLocaleDateString(),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        cell: ({ row }) =>
          row.original.status === "pending" ? (
            <DataTableRowActions
              row={row.original}
              actions={[
                {
                  label: "Review report",
                  onClick: (report) => {
                    setSelectedReport(report);
                    setResolveDialogOpen(true);
                  },
                },
              ]}
            />
          ) : null,
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-background pt-16">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage courses, users, and platform content
              </p>
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link href="/admin/courses">Open Review Queue</Link>
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="courses" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Course Review
              {pendingCourses > 0 && (
                <Badge
                  variant="destructive"
                  className="ml-1 px-1.5 py-0 text-xs"
                >
                  {pendingCourses}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <Flag className="h-4 w-4" />
              Reports
              {pendingReports > 0 && (
                <Badge className="ml-1 px-1.5 py-0 text-xs bg-yellow-500 text-yellow-50">
                  {pendingReports}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ========== OVERVIEW TAB ========== */}
          <TabsContent value="overview">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              <motion.div
                variants={itemVariants}
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
              >
                {[
                  {
                    title: "Total Courses",
                    value: adminCoursesData?.stats.total ?? courses.length,
                    icon: BookOpen,
                    color: "text-primary",
                    bg: "bg-primary/10",
                    sub: `${pendingCourses} pending review`,
                  },
                  {
                    title: "Total Lectures",
                    value: totalLectures,
                    icon: FileText,
                    color: "text-accent",
                    bg: "bg-accent/10",
                    sub: "Across all courses",
                  },
                  {
                    title: "Approved Courses",
                    value: approvedCourses,
                    icon: CheckCircle,
                    color: "text-green-500",
                    bg: "bg-green-500/10",
                    sub: "Live on platform",
                  },
                  {
                    title: "Open Reports",
                    value: pendingReports,
                    icon: AlertTriangle,
                    color: "text-yellow-500",
                    bg: "bg-yellow-500/10",
                    sub: "Awaiting review",
                  },
                ].map((stat) => (
                  <motion.div
                    key={stat.title}
                    variants={itemVariants}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  >
                    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">
                              {stat.title}
                            </p>
                            <p className="text-3xl font-bold text-foreground">
                              {stat.value}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {stat.sub}
                            </p>
                          </div>
                          <div
                            className={`${stat.bg} ${stat.color} p-3 rounded-xl`}
                          >
                            <stat.icon className="h-6 w-6" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              {/* Recent pending courses */}
              <motion.div variants={itemVariants}>
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Courses Awaiting Review</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("courses")}
                    >
                      View All
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {coursesLoading ? (
                      <div className="flex items-center justify-center py-8 text-muted-foreground">
                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                        Loading submitted courses...
                      </div>
                    ) : pendingReviewCourses.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No courses awaiting review
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {pendingReviewCourses.slice(0, 5).map((course) => (
                          <div
                            key={course.id}
                            className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border/50 bg-background/50"
                          >
                            <div className="flex items-center gap-4">
                              {course.thumbnail ? (
                                <img
                                  src={course.thumbnail}
                                  alt={course.title}
                                  className="w-16 h-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="w-16 h-10 rounded-lg bg-muted flex items-center justify-center">
                                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-foreground">
                                  {course.title}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {course.instructor?.user?.name || "Instructor"}{" "}
                                  · {course.sections.length} sections ·{" "}
                                  {course.sections.reduce(
                                    (s, sec) => s + sec.lectures.length,
                                    0,
                                  )}{" "}
                                  lectures ·{" "}
                                  {course.category?.name || "Uncategorized"}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  openReviewModal(course, "APPROVED")
                                }
                              >
                                Review
                              </Button>
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                disabled={reviewMutation.isPending}
                                onClick={() =>
                                  reviewMutation.mutate({
                                    courseId: course.id,
                                    status: "APPROVED",
                                  })
                                }
                              >
                                Approve
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Recent reports */}
              <motion.div variants={itemVariants}>
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Reports</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("reports")}
                    >
                      View All
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {reports.filter((r) => r.status === "pending").length ===
                    0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No open reports
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {reports
                          .filter((r) => r.status === "pending")
                          .slice(0, 5)
                          .map((report) => (
                            <div
                              key={report.id}
                              className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50"
                            >
                              <div className="flex items-center gap-3">
                                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                                <div>
                                  <p className="font-medium text-foreground">
                                    {report.reason}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(
                                      report.created_at,
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              {getReportBadge(report.status)}
                            </div>
                          ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* ========== COURSE REVIEW TAB ========== */}
          <TabsContent value="courses">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              <motion.div
                variants={itemVariants}
                className="flex flex-col gap-4 sm:flex-row sm:items-center"
              >
                <Select value={courseFilter} onValueChange={setCourseFilter}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="PENDING_REVIEW">
                      Pending Review
                    </SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="PUBLISHED">Published</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  disabled={coursesFetching}
                  onClick={() => void refetchCourses()}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${coursesFetching ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
              </motion.div>

              <motion.div variants={itemVariants}>
                <DataTable
                  columns={courseColumns}
                  data={filteredCourses}
                  isLoading={coursesLoading}
                  searchPlaceholder="Search courses, categories, or status..."
                  showColumnVisibility
                  pagination
                  tableViewportOffset={440}
                />
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* ========== USERS TAB ========== */}
          <TabsContent value="users">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              <motion.div variants={itemVariants}>
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      User Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 space-y-4">
                      <Users className="h-16 w-16 text-muted-foreground/30 mx-auto" />
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          User management
                        </h3>
                        <p className="text-muted-foreground max-w-md mx-auto">
                          View registered users, instructors, and manage roles
                          from the backend panel. User data is managed securely
                          through the authentication system.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto pt-4">
                        <Card className="border-border/50">
                          <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                              {uniqueInstructorsCount}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Instructors with courses
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="border-border/50">
                          <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                              {approvedCourses}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Published courses
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="border-border/50">
                          <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-foreground">
                              {reports.length}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Total reports
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* ========== REPORTS TAB ========== */}
          <TabsContent value="reports">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              <motion.div variants={itemVariants} className="flex gap-4">
                <Select value={reportFilter} onValueChange={setReportFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter reports" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Reports</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => void refetchCourses()}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </motion.div>

              <motion.div variants={itemVariants}>
                <DataTable
                  columns={reportColumns}
                  data={filteredReports}
                  searchPlaceholder="Search reports..."
                  showColumnVisibility
                  pagination
                  tableViewportOffset={440}
                />
              </motion.div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Review Course Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Review Course
            </DialogTitle>
          </DialogHeader>
          {selectedCourse && (
            <div className="space-y-6">
              <div className="flex gap-4">
                {selectedCourse.thumbnail ? (
                  <img
                    src={selectedCourse.thumbnail}
                    alt={selectedCourse.title}
                    className="w-32 h-20 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-32 h-20 rounded-lg bg-muted flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-foreground">
                      {selectedCourse.title}
                    </h3>
                    {getCourseStatusBadge(selectedCourse.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedCourse.subtitle ||
                      `By ${selectedCourse.instructor?.user?.name || "Instructor"}`}
                  </p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Badge variant="secondary">
                      {selectedCourse.category?.name || "No category"}
                    </Badge>
                    <Badge variant="secondary">
                      {selectedCourse.level || "No level"}
                    </Badge>
                    <Badge variant="secondary">
                      {formatPrice(selectedCourse.price)}
                    </Badge>
                  </div>
                </div>
              </div>

              {selectedCourse.description && (
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-1">
                    Description
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedCourse.description}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-foreground mb-2">
                  Curriculum ({selectedCourse.sections.length} sections)
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedCourse.sections.map((section, i) => (
                    <div
                      key={section.id}
                      className="p-2 rounded border border-border/50 bg-muted/30"
                    >
                      <p className="text-sm font-medium">
                        Section {i + 1}: {section.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {section.lectures.length} lectures
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedCourse.status === "PENDING_REVIEW" ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Decision
                    </label>
                    <Select
                      value={reviewAction}
                      onValueChange={(v) =>
                        setReviewAction(v as typeof reviewAction)
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APPROVED">
                          <span className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Approve & Publish
                          </span>
                        </SelectItem>
                        <SelectItem value="REJECTED">
                          <span className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-destructive" />
                            Reject
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Review Notes (optional)
                    </label>
                    <Textarea
                      placeholder="Add feedback for the instructor..."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Only courses with Pending Review status can be approved or
                  rejected.
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
            >
              Close
            </Button>
            {selectedCourse?.status === "PENDING_REVIEW" && (
              <Button
                onClick={handleSubmitReview}
                disabled={reviewMutation.isPending}
                className={
                  reviewAction === "APPROVED"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-destructive hover:bg-destructive/90"
                }
              >
                {reviewMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {reviewAction === "APPROVED" ? "Approve Course" : "Reject Course"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resolve Report Dialog */}
      <Dialog open={resolveDialogOpen} onOpenChange={setResolveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Report</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-sm font-medium text-foreground">
                  {selectedReport.reason}
                </p>
                {selectedReport.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedReport.description}
                  </p>
                )}
              </div>
              <Select
                value={resolveAction}
                onValueChange={(v) =>
                  setResolveAction(v as typeof resolveAction)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="resolved">Mark as Resolved</SelectItem>
                  <SelectItem value="dismissed">Dismiss</SelectItem>
                </SelectContent>
              </Select>
              <Textarea
                placeholder="Resolution notes..."
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setResolveDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => setResolveDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
