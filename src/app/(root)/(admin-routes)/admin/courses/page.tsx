"use client";

import { useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  approveAdminCourseMutateFn,
  getAdminCourseReviewQueueQueryFn,
  rejectAdminCourseMutateFn,
  type AdminCourseItem,
  type AdminReviewQueueResponse,
} from "@/apis/admin-course-api";
import { DataTable } from "@/components/common/data-table/data-table";
import { DataTableColumnHeader } from "@/components/common/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type ReviewCourse = AdminCourseItem;
type ReviewQueue = AdminReviewQueueResponse;

const formatDuration = (seconds: number) => {
  const minutes = Math.max(0, Math.round(seconds / 60));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export default function AdminCourseReviewPage() {
  const [selectedCourse, setSelectedCourse] = useState<ReviewCourse | null>(null);
  const [rejectNotes, setRejectNotes] = useState("");
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery<ReviewQueue>({
    queryKey: ["admin-course-review-queue"],
    queryFn: getAdminCourseReviewQueueQueryFn,
  });

  const invalidateReviewQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-course-review-queue"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
      queryClient.invalidateQueries({ queryKey: ["courses"] }),
    ]);
  };

  const approveMutation = useMutation({
    mutationFn: approveAdminCourseMutateFn,
    onSuccess: async () => {
      toast.success("Course approved and published.");
      setSelectedCourse(null);
      setRejectNotes("");
      await invalidateReviewQueries();
    },
    onError: (error) => {
      const apiMessage = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : null;
      toast.error(apiMessage || (error instanceof Error ? error.message : "Approval failed."));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: rejectAdminCourseMutateFn,
    onSuccess: async () => {
      toast.success("Course rejected and returned to instructor.");
      setSelectedCourse(null);
      setRejectNotes("");
      await invalidateReviewQueries();
    },
    onError: (error) => {
      const apiMessage = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : null;
      toast.error(apiMessage || (error instanceof Error ? error.message : "Rejection failed."));
    },
  });

  const isMutating = approveMutation.isPending || rejectMutation.isPending;

  const courses = data?.courses ?? [];

  const columns = useMemo<ColumnDef<ReviewCourse>[]>(
    () => [
      {
        accessorFn: (course) => `${course.title} ${course.instructor.user.name}`,
        id: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Course" />
        ),
        cell: ({ row }) => {
          const course = row.original;
          return (
            <button
              type="button"
              onClick={() => setSelectedCourse(course)}
              className="flex min-w-52 items-center gap-3 text-left"
            >
              <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {course.thumbnail ? (
                  <Image src={course.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center"><BookOpen className="h-4 w-4 text-muted-foreground" /></span>
                )}
              </span>
              <span className="min-w-0">
                <span className="block max-w-56 truncate font-medium text-foreground">{course.title}</span>
                <span className="block max-w-56 truncate text-xs text-muted-foreground">{course.instructor.user.name}</span>
              </span>
            </button>
          );
        },
      },
      {
        accessorFn: (course) => course.category?.name ?? "Uncategorized",
        id: "category",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      },
      {
        accessorKey: "level",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Level" />,
      },
      {
        accessorKey: "price",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Price" />,
        cell: ({ row }) => new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(row.original.price),
      },
      {
        id: "curriculum",
        accessorFn: (course) => course.sections.reduce((sum, section) => sum + section.lectures.length, 0),
        header: "Curriculum",
        cell: ({ row }) => {
          const course = row.original;
          const lectureCount = course.sections.reduce((sum, section) => sum + section.lectures.length, 0);
          return <span className="whitespace-nowrap text-muted-foreground">{course.sections.length} sections · {lectureCount} lectures</span>;
        },
      },
      {
        accessorKey: "updatedAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Submitted" />,
        cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString(),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedCourse(row.original)}>Review</Button>
            <Button size="sm" variant="destructive" onClick={() => rejectMutation.mutate({ courseId: row.original.id })} disabled={isMutating}>
              {rejectMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
              <span className="sr-only">Reject {row.original.title}</span>
            </Button>
            <Button size="sm" onClick={() => approveMutation.mutate(row.original.id)} disabled={isMutating}>
              {approveMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              <span className="sr-only">Approve {row.original.title}</span>
            </Button>
          </div>
        ),
      },
    ],
    [approveMutation, isMutating, rejectMutation],
  );

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <Button variant="outline" size="icon" asChild className="mt-1 rounded-xl">
              <Link href="/admin" aria-label="Back to admin dashboard"><ArrowLeft className="h-4 w-4" /></Link>
            </Button>
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
                <ShieldCheck className="h-4 w-4" /> ADMIN WORKSPACE
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Course review</h1>
              <p className="mt-2 max-w-2xl text-muted-foreground">Review instructor submissions, inspect the curriculum, and approve courses for learners.</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => void refetch()} disabled={isPending} className="rounded-xl">
            {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Refresh queue
          </Button>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { title: "Awaiting review", value: data?.stats.pending ?? 0, icon: Clock3, color: "text-amber-600", tint: "bg-amber-500/10" },
            { title: "Approved", value: data?.stats.approved ?? 0, icon: CheckCircle2, color: "text-emerald-600", tint: "bg-emerald-500/10" },
            { title: "Live in catalog", value: data?.stats.published ?? 0, icon: GraduationCap, color: "text-primary", tint: "bg-primary/10" },
          ].map((stat) => (
            <Card key={stat.title} className="rounded-2xl border-border/70 shadow-sm">
              <CardContent className="flex items-center justify-between p-5">
                <div><p className="text-sm text-muted-foreground">{stat.title}</p><p className="mt-1 text-3xl font-bold">{stat.value}</p></div>
                <div className={`rounded-xl p-3 ${stat.tint} ${stat.color}`}><stat.icon className="h-5 w-5" /></div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5 sm:px-6">
            <div><h2 className="text-lg font-semibold">Submission queue</h2><p className="mt-1 text-sm text-muted-foreground">{data?.stats.pending ?? 0} course{data?.stats.pending === 1 ? "" : "s"} waiting for a decision</p></div>
          </div>

          {isError ? (
            <div className="p-10 text-center">
              <p className="font-medium">Could not load the review queue.</p>
              <p className="mt-1 text-sm text-muted-foreground">Check your admin access and try again.</p>
              <Button variant="outline" className="mt-4" onClick={() => void refetch()}>Try again</Button>
            </div>
          ) : (
            <div className="p-4">
              <DataTable
                columns={columns}
                data={courses}
                isLoading={isPending}
                searchPlaceholder="Search courses, instructors, or categories..."
                showColumnVisibility
                pagination
                tableViewportOffset={460}
              />
            </div>
          )}
        </section>
      </div>

      <Dialog open={!!selectedCourse} onOpenChange={(open) => { if (!open) { setSelectedCourse(null); setRejectNotes(""); } }}>
        {selectedCourse && <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl p-0">
          <div className="relative h-52 bg-muted sm:h-64">{selectedCourse.thumbnail && <Image src={selectedCourse.thumbnail} alt="" fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="absolute bottom-5 left-6 right-6 text-white"><Badge className="mb-3 border-white/30 bg-white/15 text-white">{selectedCourse.category?.name || "No category"}</Badge><DialogHeader><DialogTitle className="text-left text-2xl text-white">{selectedCourse.title}</DialogTitle></DialogHeader><p className="mt-1 text-sm text-white/80">Submitted by {selectedCourse.instructor.user.name}</p></div></div>
          <div className="space-y-6 p-6">
            <div><h3 className="mb-2 font-semibold">Course overview</h3><p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{selectedCourse.description}</p></div>
            <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Level</p><p className="mt-1 font-medium">{selectedCourse.level}</p></div><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Price</p><p className="mt-1 font-medium">{new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(selectedCourse.price)}</p></div><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Instructor contact</p><p className="mt-1 truncate font-medium">{selectedCourse.instructor.user.email || "Not provided"}</p></div></div>
            <div><h3 className="mb-3 font-semibold">Curriculum <span className="font-normal text-muted-foreground">({selectedCourse.sections.length} sections)</span></h3><div className="space-y-3">{selectedCourse.sections.map((section, index) => <div key={section.id} className="rounded-xl border p-4"><p className="font-medium">{index + 1}. {section.title}</p><div className="mt-3 space-y-2">{section.lectures.map((lecture) => <div key={lecture.id} className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span className="inline-flex min-w-0 items-center gap-2"><BookOpen className="h-4 w-4 shrink-0" /><span className="truncate">{lecture.title}</span><Badge variant="outline" className="text-[10px]">{lecture.type}</Badge></span>{lecture.video?.duration ? <span className="shrink-0">{formatDuration(lecture.video.duration)}</span> : null}</div>)}{section.lectures.length === 0 && <p className="text-sm text-muted-foreground">No lectures added.</p>}</div></div>)}</div></div>
            <div>
              <label className="mb-2 block text-sm font-medium">Review notes (optional for rejection)</label>
              <Textarea
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                placeholder="Share feedback for the instructor if requesting changes or rejecting..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => { setSelectedCourse(null); setRejectNotes(""); }} className="rounded-xl">Close</Button>
              <Button variant="destructive" onClick={() => rejectMutation.mutate({ courseId: selectedCourse.id, notes: rejectNotes })} disabled={isMutating} className="rounded-xl">
                {rejectMutation.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <X className="mr-2 h-4 w-4" />}Reject
              </Button>
              <Button onClick={() => approveMutation.mutate(selectedCourse.id)} disabled={isMutating} className="rounded-xl">
                {approveMutation.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}Approve and publish
              </Button>
            </div>
          </div>
        </DialogContent>}
      </Dialog>
    </main>
  );
}
