"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Layers3,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { approveCourseMutateFn, getCourseReviewQueueQueryFn } from "@/apis/course-api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type ReviewLecture = { id: string; title: string; type: string; video?: { duration: number | null; status: string } | null };
type ReviewSection = { id: string; title: string; lectures: ReviewLecture[] };
type ReviewCourse = {
  id: string;
  title: string;
  subtitle?: string | null;
  description: string;
  thumbnail?: string | null;
  price: number;
  level: string;
  status: string;
  updatedAt: string;
  category: { id: string; name: string };
  instructor: { user: { id: string; name: string; email?: string | null } };
  sections: ReviewSection[];
};
type ReviewQueue = {
  courses: ReviewCourse[];
  stats: { pending: number; approved: number; published: number };
};

const formatDuration = (seconds: number) => {
  const minutes = Math.max(0, Math.round(seconds / 60));
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export default function AdminCourseReviewPage() {
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<ReviewCourse | null>(null);
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery<ReviewQueue>({
    queryKey: ["admin-course-review-queue"],
    queryFn: getCourseReviewQueueQueryFn,
  });
  const approveMutation = useMutation({
    mutationFn: approveCourseMutateFn,
    onSuccess: async () => {
      toast.success("Course approved and published.");
      setSelectedCourse(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-course-review-queue"] }),
        queryClient.invalidateQueries({ queryKey: ["courses"] }),
      ]);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Approval failed."),
  });

  const courses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (data?.courses ?? []).filter((course) =>
      `${course.title} ${course.instructor.user.name} ${course.category.name}`
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [data?.courses, search]);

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
            <div className="relative w-full sm:w-72"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses or instructors" className="rounded-xl pl-9" /></div>
          </div>

          <div className="divide-y">
            {isPending && Array.from({ length: 3 }).map((_, index) => <div key={index} className="flex gap-4 p-5"><Skeleton className="h-24 w-40 rounded-xl" /><div className="flex-1 space-y-3"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-2/3" /></div></div>)}
            {isError && <div className="p-10 text-center"><p className="font-medium">Could not load the review queue.</p><p className="mt-1 text-sm text-muted-foreground">Check your admin access and try again.</p><Button variant="outline" className="mt-4" onClick={() => void refetch()}>Try again</Button></div>}
            {!isPending && !isError && courses.length === 0 && <div className="px-6 py-16 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><CheckCircle2 className="h-7 w-7" /></div><h3 className="text-lg font-semibold">{search ? "No matching submissions" : "Review queue is clear"}</h3><p className="mt-1 text-sm text-muted-foreground">{search ? "Try a different course or instructor name." : "New instructor submissions will appear here."}</p></div>}
            {!isPending && courses.map((course) => {
              const lectureCount = course.sections.reduce((sum, section) => sum + section.lectures.length, 0);
              return (
                <article key={course.id} className="grid gap-5 p-5 transition-colors hover:bg-muted/30 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:px-6">
                  <button type="button" onClick={() => setSelectedCourse(course)} className="relative aspect-video overflow-hidden rounded-xl bg-muted text-left">
                    {course.thumbnail ? <Image src={course.thumbnail} alt="" fill sizes="180px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><BookOpen className="h-8 w-8" /></div>}
                  </button>
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2"><Badge variant="secondary">{course.category.name}</Badge><Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"><Clock3 className="mr-1 h-3 w-3" /> In review</Badge></div>
                    <button type="button" onClick={() => setSelectedCourse(course)} className="text-left"><h3 className="line-clamp-1 text-lg font-semibold hover:text-primary">{course.title}</h3></button>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.subtitle || course.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{course.instructor.user.name}</span><span className="inline-flex items-center gap-1.5"><Layers3 className="h-3.5 w-3.5" />{course.sections.length} sections</span><span className="inline-flex items-center gap-1.5"><Video className="h-3.5 w-3.5" />{lectureCount} lectures</span><span className="font-medium text-foreground">{new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(course.price)}</span></div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:items-stretch"><Button variant="outline" onClick={() => setSelectedCourse(course)} className="rounded-xl">Review details</Button><Button onClick={() => approveMutation.mutate(course.id)} disabled={approveMutation.isPending} className="rounded-xl"><Check className="mr-2 h-4 w-4" />Approve</Button></div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <Dialog open={!!selectedCourse} onOpenChange={(open) => !open && setSelectedCourse(null)}>
        {selectedCourse && <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl p-0">
          <div className="relative h-52 bg-muted sm:h-64">{selectedCourse.thumbnail && <Image src={selectedCourse.thumbnail} alt="" fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />}<div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="absolute bottom-5 left-6 right-6 text-white"><Badge className="mb-3 border-white/30 bg-white/15 text-white">{selectedCourse.category.name}</Badge><DialogHeader><DialogTitle className="text-left text-2xl text-white">{selectedCourse.title}</DialogTitle></DialogHeader><p className="mt-1 text-sm text-white/80">Submitted by {selectedCourse.instructor.user.name}</p></div></div>
          <div className="space-y-6 p-6">
            <div><h3 className="mb-2 font-semibold">Course overview</h3><p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{selectedCourse.description}</p></div>
            <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Level</p><p className="mt-1 font-medium">{selectedCourse.level}</p></div><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Price</p><p className="mt-1 font-medium">{new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(selectedCourse.price)}</p></div><div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Instructor contact</p><p className="mt-1 truncate font-medium">{selectedCourse.instructor.user.email || "Not provided"}</p></div></div>
            <div><h3 className="mb-3 font-semibold">Curriculum <span className="font-normal text-muted-foreground">({selectedCourse.sections.length} sections)</span></h3><div className="space-y-3">{selectedCourse.sections.map((section, index) => <div key={section.id} className="rounded-xl border p-4"><p className="font-medium">{index + 1}. {section.title}</p><div className="mt-3 space-y-2">{section.lectures.map((lecture) => <div key={lecture.id} className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span className="inline-flex min-w-0 items-center gap-2"><BookOpen className="h-4 w-4 shrink-0" /><span className="truncate">{lecture.title}</span><Badge variant="outline" className="text-[10px]">{lecture.type}</Badge></span>{lecture.video?.duration ? <span className="shrink-0">{formatDuration(lecture.video.duration)}</span> : null}</div>)}{section.lectures.length === 0 && <p className="text-sm text-muted-foreground">No lectures added.</p>}</div></div>)}</div></div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button variant="outline" onClick={() => setSelectedCourse(null)} className="rounded-xl">Close</Button><Button onClick={() => approveMutation.mutate(selectedCourse.id)} disabled={approveMutation.isPending} className="rounded-xl">{approveMutation.isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}Approve and publish</Button></div>
          </div>
        </DialogContent>}
      </Dialog>
    </main>
  );
}
