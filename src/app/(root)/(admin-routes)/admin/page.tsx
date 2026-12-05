"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { ColumnDef } from "@tanstack/react-table";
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
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  BarChart3,
  Flag,
  MessageSquare,
  DollarSign,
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

const getReviewBadge = (status: string | null) => {
  switch (status) {
    case "approved":
      return <Badge className="border-green-500/20 bg-green-500/10 text-green-600">Approved</Badge>;
    case "rejected":
      return <Badge variant="destructive">Rejected</Badge>;
    case "needs_changes":
      return <Badge className="border-yellow-500/20 bg-yellow-500/10 text-yellow-700">Needs Changes</Badge>;
    default:
      return <Badge variant="secondary">Pending Review</Badge>;
  }
};

const getReportBadge = (status: string) => {
  switch (status) {
    case "resolved":
      return <Badge className="border-green-500/20 bg-green-500/10 text-green-600">Resolved</Badge>;
    case "dismissed":
      return <Badge variant="secondary">Dismissed</Badge>;
    default:
      return <Badge className="border-yellow-500/20 bg-yellow-500/10 text-yellow-700">Pending</Badge>;
  }
};

interface CourseWithSections {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  category: string | null;
  level: string | null;
  price: number | null;
  status: string | null;
  review_status: string | null;
  review_notes: string | null;
  reviewed_at: string | null;
  user_id: string;
  course_image_url: string | null;
  created_at: string;
  sections: {
    id: string;
    title: string;
    lectures: { id: string; title: string; type: string }[];
  }[];
}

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

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  // Course review state
  const [courses, setCourses] = useState<CourseWithSections[]>([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] =
    useState<CourseWithSections | null>(null);
  const [reviewAction, setReviewAction] = useState<
    "approved" | "rejected" | "needs_changes"
  >("approved");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // Reports state
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [reportFilter, setReportFilter] = useState("all");
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ContentReport | null>(
    null,
  );
  const [resolveAction, setResolveAction] = useState<"resolved" | "dismissed">(
    "resolved",
  );
  const [resolveNotes, setResolveNotes] = useState("");

  const filteredCourses = useMemo(
    () => courses.filter((course) => courseFilter === "all" || course.review_status === courseFilter),
    [courses, courseFilter],
  );
  const filteredReports = useMemo(
    () => reports.filter((report) => reportFilter === "all" || report.status === reportFilter),
    [reports, reportFilter],
  );

  const pendingCourses = courses.filter(
    (c) => c.review_status === "pending",
  ).length;
  const approvedCourses = courses.filter(
    (c) => c.review_status === "approved",
  ).length;
  const pendingReports = reports.filter((r) => r.status === "pending").length;
  const totalLectures = courses.reduce(
    (sum, c) => sum + c.sections.reduce((s, sec) => s + sec.lectures.length, 0),
    0,
  );

  const courseColumns = useMemo<ColumnDef<CourseWithSections>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Course",
        cell: ({ row }) => {
          const course = row.original;
          return (
            <div className="flex min-w-52 items-center gap-3">
              {course.course_image_url ? (
                <img src={course.course_image_url} alt="" className="h-9 w-14 shrink-0 rounded object-cover" />
              ) : (
                <div className="flex h-9 w-14 shrink-0 items-center justify-center rounded bg-muted"><BookOpen className="h-4 w-4 text-muted-foreground" /></div>
              )}
              <div className="min-w-0">
                <p className="max-w-56 truncate font-medium text-foreground">{course.title}</p>
                <p className="max-w-56 truncate text-xs text-muted-foreground">{course.subtitle || "Course submission"}</p>
              </div>
            </div>
          );
        },
      },
      { accessorKey: "category", header: "Category", cell: ({ row }) => row.original.category || "—" },
      { accessorKey: "level", header: "Level", cell: ({ row }) => row.original.level || "—" },
      { accessorKey: "price", header: "Price", cell: ({ row }) => row.original.price ? `$${row.original.price}` : "Free" },
      {
        id: "content",
        accessorFn: (course) => course.sections.reduce((total, section) => total + section.lectures.length, 0),
        header: "Content",
        cell: ({ row }) => `${row.original.sections.length} sections · ${row.original.sections.reduce((total, section) => total + section.lectures.length, 0)} lectures`,
      },
      { accessorKey: "review_status", header: "Review status", cell: ({ row }) => getReviewBadge(row.original.review_status) },
      { accessorKey: "created_at", header: "Submitted", cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString() },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        cell: ({ row }) => (
          <DataTableRowActions
            row={row.original}
            actions={[
              { label: "Review course", onClick: (course) => { setSelectedCourse(course); setReviewDialogOpen(true); } },
              { label: "Quick approve", onClick: (course) => { setSelectedCourse(course); setReviewAction("approved"); setReviewDialogOpen(true); } },
              { label: "Reject", onClick: (course) => { setSelectedCourse(course); setReviewAction("rejected"); setReviewDialogOpen(true); } },
            ]}
          />
        ),
      },
    ],
    [],
  );

  const reportColumns = useMemo<ColumnDef<ContentReport>[]>(
    () => [
      { accessorKey: "reason", header: "Reason", cell: ({ row }) => <span className="font-medium">{row.original.reason}</span> },
      { accessorKey: "description", header: "Description", cell: ({ row }) => <span className="block max-w-72 truncate text-muted-foreground">{row.original.description || "—"}</span> },
      { accessorKey: "status", header: "Status", cell: ({ row }) => getReportBadge(row.original.status) },
      { accessorKey: "created_at", header: "Date", cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString() },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        cell: ({ row }) => row.original.status === "pending" ? (
          <DataTableRowActions
            row={row.original}
            actions={[{ label: "Review report", onClick: (report) => { setSelectedReport(report); setResolveDialogOpen(true); } }]}
          />
        ) : null,
      },
    ],
    [],
  );

  //   if (loading || authLoading) {
  //     return (
  //       <div className="min-h-screen bg-background flex items-center justify-center">
  //         <RefreshCw className="h-8 w-8 animate-spin text-primary" />
  //       </div>
  //     );
  //   }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Manage courses, users, and platform content
            </p>
          </div>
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
                    value: courses.length,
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
                    {courses.filter((c) => c.review_status === "pending")
                      .length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No courses awaiting review
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {courses
                          .filter((c) => c.review_status === "pending")
                          .slice(0, 5)
                          .map((course) => (
                            <div
                              key={course.id}
                              className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50"
                            >
                              <div className="flex items-center gap-4">
                                {course.course_image_url ? (
                                  <img
                                    src={course.course_image_url}
                                    alt=""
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
                                    {course.sections.length} sections ·{" "}
                                    {course.sections.reduce(
                                      (s, sec) => s + sec.lectures.length,
                                      0,
                                    )}{" "}
                                    lectures ·{" "}
                                    {course.category || "Uncategorized"}
                                  </p>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedCourse(course);
                                  setReviewDialogOpen(true);
                                }}
                              >
                                Review
                              </Button>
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
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="pending">Pending Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="needs_changes">Needs Changes</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => {}}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </motion.div>

                            <motion.div variants={itemVariants}>
                <DataTable
                  columns={courseColumns}
                  data={filteredCourses}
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
                              {courses.length}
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
                <Button variant="outline" onClick={() => {}}>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Review Course
            </DialogTitle>
          </DialogHeader>
          {selectedCourse && (
            <div className="space-y-6">
              <div className="flex gap-4">
                {selectedCourse.course_image_url ? (
                  <img
                    src={selectedCourse.course_image_url}
                    alt=""
                    className="w-32 h-20 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-32 h-20 rounded-lg bg-muted flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    {selectedCourse.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedCourse.subtitle}
                  </p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Badge variant="secondary">
                      {selectedCourse.category || "No category"}
                    </Badge>
                    <Badge variant="secondary">
                      {selectedCourse.level || "No level"}
                    </Badge>
                    <Badge variant="secondary">
                      {selectedCourse.price
                        ? `$${selectedCourse.price}`
                        : "Free"}
                    </Badge>
                  </div>
                </div>
              </div>

              {selectedCourse.description && (
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-1">
                    Description
                  </h4>
                  <p className="text-sm text-muted-foreground">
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

              {selectedCourse.review_notes && (
                <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">
                    Previous review notes:
                  </p>
                  <p className="text-sm text-foreground">
                    {selectedCourse.review_notes}
                  </p>
                </div>
              )}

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
                      <SelectItem value="approved">
                        <span className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />{" "}
                          Approve
                        </span>
                      </SelectItem>
                      <SelectItem value="needs_changes">
                        <span className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-yellow-500" /> Request
                          Changes
                        </span>
                      </SelectItem>
                      <SelectItem value="rejected">
                        <span className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-destructive" />{" "}
                          Reject
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Review Notes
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
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {}}
              disabled={reviewLoading}
              className={
                reviewAction === "approved"
                  ? "bg-green-600 hover:bg-green-700"
                  : reviewAction === "rejected"
                    ? "bg-destructive hover:bg-destructive/90"
                    : ""
              }
            >
              {reviewLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {reviewAction === "approved"
                ? "Approve Course"
                : reviewAction === "rejected"
                  ? "Reject Course"
                  : "Request Changes"}
            </Button>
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
            <Button onClick={() => {}}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
