"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Ellipsis,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Course, Lecture } from "@/types/course-types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface VideoPlayerProps {
  course: Course;
}

const fallbackSections = [
  {
    id: "fallback-1",
    title: "Section 1: Introduction",
    completed: 11,
    lectures: 14,
    duration: 60,
  },
  {
    id: "fallback-2",
    title: "Section 2: Basics: Variables, Data Types, Operators & Functions",
    completed: 45,
    lectures: 51,
    duration: 196,
  },
  {
    id: "fallback-3",
    title: "Section 3: Efficient Development & Debugging",
    completed: 18,
    lectures: 19,
    duration: 59,
  },
  {
    id: "fallback-4",
    title:
      "Section 4: Working with Control Structures (if Statements, Loops, Error Handling)",
    completed: 44,
    lectures: 48,
    duration: 232,
  },
  {
    id: "fallback-5",
    title:
      "Section 5: Behind the Scenes & The (Weird) Past (ES3, ES5) & Present (ES6+)",
    completed: 4,
    lectures: 13,
    duration: 94,
  },
  {
    id: "fallback-6",
    title: "Section 6: More on Functions",
    completed: 23,
    lectures: 25,
    duration: 100,
  },
  {
    id: "fallback-7",
    title: "Section 7: Working with the DOM (Browser HTML Code) in JavaScript",
    completed: 39,
    lectures: 42,
    duration: 218,
  },
  {
    id: "fallback-8",
    title: "Section 8: More on Arrays & Iterables",
    completed: 23,
    lectures: 31,
    duration: 125,
  },
];

function getLectureVideo(lecture: Lecture) {
  return (
    lecture.video?.streamUrl ||
    lecture.video?.originalUrl ||
    lecture.videoUrl ||
    ""
  );
}

function formatDuration(seconds: number) {
  if (!seconds) return "Duration unavailable";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours && minutes) return `${hours}hr ${minutes}min`;
  if (hours) return `${hours}hr`;
  return `${minutes}min`;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({ course }: VideoPlayerProps) {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sections = useMemo(
    () => [...(course.sections ?? [])].sort((a, b) => a.order - b.order),
    [course.sections],
  );
  const lectures = useMemo(
    () =>
      sections.flatMap((section) =>
        [...section.lectures].sort((a, b) => a.order - b.order),
      ),
    [sections],
  );
  const firstVideoLecture = lectures.find((lecture) =>
    getLectureVideo(lecture),
  );
  const displayTitle =
    course.title || "JavaScript - The Complete Guide (Beginner + Advanced)";
  const [selectedLectureId, setSelectedLectureId] = useState(
    firstVideoLecture?.id ?? "",
  );
  const selectedLecture = lectures.find(
    (lecture) => lecture.id === selectedLectureId,
  );
  const videoUrl =
    (selectedLecture ? getLectureVideo(selectedLecture) : "") ||
    course.promoVideo ||
    "";

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration || 0);
    const markPlaying = () => setIsPlaying(true);
    const markPaused = () => setIsPlaying(false);
    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("play", markPlaying);
    video.addEventListener("pause", markPaused);
    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("play", markPlaying);
      video.removeEventListener("pause", markPaused);
    };
  }, []);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    videoRef.current?.load();
  }, [videoUrl]);

  useEffect(() => {
    const handleFullscreenChange = () =>
      setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(
    () => () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    },
    [],
  );

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;
    if (video.paused) {
      try {
        await video.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
    }
  };

  const seek = (value: number[]) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const skip = (seconds: number) => {
    if (videoRef.current)
      videoRef.current.currentTime = Math.max(0, currentTime + seconds);
  };

  const changeVolume = (value: number[]) => {
    if (!videoRef.current) return;
    videoRef.current.volume = value[0];
    setVolume(value[0]);
    setIsMuted(value[0] === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = async () => {
    if (!playerRef.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await playerRef.current.requestFullscreen();
  };

  const changePlaybackRate = () => {
    const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    setPlaybackRate(nextRate);
    if (videoRef.current) videoRef.current.playbackRate = nextRate;
  };

  const selectLecture = (lecture: Lecture) => {
    if (!getLectureVideo(lecture)) return;
    setSelectedLectureId(lecture.id);
  };

  const copyCourseLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setShareCopied(false);
    }
  };

  const totalLectures = sections.length
    ? sections.reduce((total, section) => total + section.lectures.length, 0)
    : fallbackSections.reduce((total, section) => total + section.lectures, 0);

  return (
    <main className="min-h-screen text-foreground">
      <header className="top-0 z-30 border-b bg-background text-foreground">
        <div className="mx-auto flex min-h-16 max-w-[1800px] items-center gap-3 px-4 py-3 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to course"
            className="shrink-0 text-foreground hover:bg-foreground/10 hover:text-foreground"
            onClick={() =>
              router.push(`/courses/${params.slug || course.slug}`)
            }
          >
            <ArrowLeft className="size-5" />
          </Button>
          <div className="min-w-0 flex-1 border-l border-foreground/20 pl-4">
            <p className="truncate text-sm font-medium sm:text-base">
              {displayTitle}
            </p>
            {selectedLecture && (
              <p className="truncate text-xs text-muted-foreground">
                {selectedLecture.title}
              </p>
            )}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="text-sm font-medium">Course content</p>
              <p className="text-xs text-muted-foreground">
                {totalLectures} lectures
              </p>
            </div>
            <Button
              variant="outline"
              className="border-foreground/30 bg-transparent text-foreground hover:bg-foreground/10 hover:text-foreground"
              onClick={copyCourseLink}
            >
              {shareCopied ? (
                <Check className="mr-2 size-4" />
              ) : (
                <Share2 className="mr-2 size-4" />
              )}
              {shareCopied ? "Copied" : "Share"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="More course options"
              className="text-background hover:bg-background/10 hover:text-background"
            >
              <Ellipsis className="size-5" />
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Share course"
            className="md:hidden"
            onClick={copyCourseLink}
          >
            {shareCopied ? (
              <Check className="size-4" />
            ) : (
              <Share2 className="size-4" />
            )}
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1800px] grid-cols-1 lg:min-h-[calc(100vh-65px)] lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_440px]">
        <section className="min-w-0">
          <div
            ref={playerRef}
            className="group/player relative mx-0.5 mt-0.5 aspect-video overflow-hidden rounded-lg bg-black sm:mx-1 sm:mt-1 lg:mx-2 lg:mt-2 lg:max-h-[calc(100vh-65px)]"
            onMouseMove={() => {
              setShowControls(true);
              if (controlsTimer.current) clearTimeout(controlsTimer.current);
              controlsTimer.current = setTimeout(
                () => isPlaying && setShowControls(false),
                2800,
              );
            }}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            {videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                className="size-full object-contain"
                playsInline
                onClick={togglePlay}
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-muted/30 p-8 text-center text-muted-foreground">
                <div className="max-w-sm space-y-3">
                  <Play className="mx-auto size-10 opacity-60" />
                  <p className="font-medium">
                    No video is available for this course yet.
                  </p>
                  <p className="text-sm">
                    Choose a lecture with a video from the course content panel.
                  </p>
                </div>
              </div>
            )}

            {videoUrl && !isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play video"
                className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20"
              >
                <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl ring-1 ring-white/20 sm:size-24">
                  <Play className="ml-1 size-9 fill-current sm:size-10" />
                </span>
              </button>
            )}

            {videoUrl && showControls && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-3 pt-14 text-white sm:px-6"
              >
                <Slider
                  value={[currentTime]}
                  max={duration || 1}
                  step={0.1}
                  onValueChange={seek}
                  className="mb-2 cursor-pointer [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:border-primary"
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1 sm:gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={isPlaying ? "Pause" : "Play"}
                      onClick={togglePlay}
                      className="size-8 text-white hover:bg-white/15 hover:text-white"
                    >
                      {isPlaying ? (
                        <Pause className="size-4" />
                      ) : (
                        <Play className="size-4 fill-current" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Back 10 seconds"
                      onClick={() => skip(-10)}
                      className="hidden size-8 text-white hover:bg-white/15 hover:text-white sm:inline-flex"
                    >
                      <RotateCcw className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Forward 10 seconds"
                      onClick={() => skip(10)}
                      className="hidden size-8 text-white hover:bg-white/15 hover:text-white sm:inline-flex"
                    >
                      <RotateCw className="size-4" />
                    </Button>
                    <span className="whitespace-nowrap text-xs tabular-nums">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="group/volume hidden items-center gap-2 sm:flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={isMuted ? "Unmute" : "Mute"}
                        onClick={toggleMute}
                        className="size-8 text-white hover:bg-white/15 hover:text-white"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="size-4" />
                        ) : (
                          <Volume2 className="size-4" />
                        )}
                      </Button>
                      <div className="w-0 overflow-hidden transition-all group-hover/volume:w-20">
                        <Slider
                          value={[isMuted ? 0 : volume]}
                          max={1}
                          step={0.01}
                          onValueChange={changeVolume}
                        />
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={changePlaybackRate}
                      className="h-8 px-2 text-xs text-white hover:bg-white/15 hover:text-white"
                    >
                      {playbackRate}x
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={
                        isFullscreen ? "Exit fullscreen" : "Fullscreen"
                      }
                      onClick={toggleFullscreen}
                      className="size-8 text-white hover:bg-white/15 hover:text-white"
                    >
                      {isFullscreen ? (
                        <Minimize className="size-4" />
                      ) : (
                        <Maximize className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="border-b px-4 sm:px-7">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="h-12 w-full justify-start gap-5 overflow-x-auto rounded-none bg-transparent p-0">
                <TabsTrigger
                  value="overview"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="qa"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Q&amp;A
                </TabsTrigger>
                <TabsTrigger
                  value="notes"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Notes
                </TabsTrigger>
                <TabsTrigger
                  value="announcements"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Announcements
                </TabsTrigger>
                <TabsTrigger
                  value="reviews"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Reviews
                </TabsTrigger>
                <TabsTrigger
                  value="tools"
                  className="h-12 shrink-0 rounded-none border-b-2 border-transparent px-1 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Learning tools
                </TabsTrigger>
              </TabsList>
              <TabsContent
                value="overview"
                className="mx-auto max-w-5xl px-1 py-8 sm:py-12"
              >
                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-sm font-medium text-muted-foreground">
                      Course overview
                    </p>
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      {course.subtitle ||
                        (course.description
                          ? displayTitle
                          : "Modern JavaScript from the beginning, all the way up to expert level")}
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {course.category?.name && (
                        <Badge variant="secondary">
                          {course.category.name}
                        </Badge>
                      )}
                      <Badge variant="outline">
                        {course.level.toLowerCase()}
                      </Badge>
                      <Badge variant="outline">
                        {course.totalLectures || totalLectures} lectures
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm leading-7 text-muted-foreground">
                    {course.description ? (
                      <p className="whitespace-pre-line">
                        {course.description}
                      </p>
                    ) : (
                      <p>
                        Modern JavaScript from the beginning, all the way up to
                        expert level. Start with the fundamentals and build your
                        skills one lesson at a time.
                      </p>
                    )}
                  </div>
                  {course.learningObjectives?.length ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold">What you’ll learn</h3>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {course.learningObjectives.map((objective) => (
                          <li
                            key={objective}
                            className="flex gap-2 text-sm text-muted-foreground"
                          >
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                            {objective}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div className="grid gap-4 border-t pt-5 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-muted-foreground">Instructor</p>
                      <p className="mt-1 font-medium">
                        {course.instructor?.user?.name || "Course instructor"}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Course content</p>
                      <p className="mt-1 font-medium">
                        {sections.length || fallbackSections.length} sections ·{" "}
                        {totalLectures} lectures
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              {(
                ["qa", "notes", "announcements", "reviews", "tools"] as const
              ).map((tab) => (
                <TabsContent
                  key={tab}
                  value={tab}
                  className="min-h-44 py-12 text-center text-sm text-muted-foreground"
                >
                  {tab === "reviews" && course._count?.reviews
                    ? `${course._count.reviews} learner reviews`
                    : "There’s no content here yet."}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <aside className="mx-0.5 mb-0.5 mt-1 overflow-hidden rounded-lg border bg-card sm:mx-1 sm:mb-1 lg:mx-0 lg:mb-2 lg:mr-2 lg:mt-2">
          <div className="flex h-14 items-center justify-between border-b px-5">
            <h2 className="font-semibold">Course content</h2>
            <span className="text-xs text-muted-foreground">
              {sections.length || fallbackSections.length} sections ·{" "}
              {totalLectures} lectures
            </span>
          </div>
          {sections.length ? (
            <ScrollArea className="h-[calc(100vh-121px)] lg:h-[calc(100vh-121px)]">
              <Accordion
                type="multiple"
                defaultValue={sections[0] ? [sections[0].id] : []}
                className="w-full"
              >
                {sections.map((section) => {
                  const sectionDuration = section.lectures.reduce(
                    (total, lecture) =>
                      total +
                      (lecture.video?.duration ?? lecture.duration ?? 0),
                    0,
                  );
                  return (
                    <AccordionItem
                      value={section.id}
                      key={section.id}
                      className="border-b px-5"
                    >
                      <AccordionTrigger className="py-5 hover:no-underline">
                        <div className="min-w-0 pr-3">
                          <p className="text-left text-sm font-semibold leading-5">
                            {section.title}
                          </p>
                          <p className="mt-2 text-xs font-normal text-muted-foreground">
                            {section.lectures.length} lectures{" "}
                            <span className="px-1">|</span>{" "}
                            {formatDuration(sectionDuration)}
                          </p>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pb-3">
                        <div className="space-y-1">
                          {section.lectures.map((lecture) => {
                            const hasVideo = Boolean(getLectureVideo(lecture));
                            const selected = selectedLectureId === lecture.id;
                            return (
                              <button
                                type="button"
                                key={lecture.id}
                                disabled={!hasVideo}
                                onClick={() => selectLecture(lecture)}
                                className={`flex w-full items-start gap-3 rounded-md px-3 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "bg-primary/10 text-foreground" : "hover:bg-muted"}`}
                              >
                                <span className="mt-0.5 text-primary">
                                  {selected && isPlaying ? (
                                    <span className="block size-4 animate-pulse rounded-full bg-primary" />
                                  ) : (
                                    <Play className="size-4" />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-medium leading-5">
                                    {lecture.title}
                                  </span>
                                  <span className="mt-1 block text-xs text-muted-foreground">
                                    {lecture.video?.duration || lecture.duration
                                      ? formatDuration(
                                          lecture.video?.duration ??
                                            lecture.duration ??
                                            0,
                                        )
                                      : hasVideo
                                        ? "Video lesson"
                                        : "Video unavailable"}
                                  </span>
                                </span>
                                {selected && (
                                  <Badge
                                    variant="secondary"
                                    className="shrink-0"
                                  >
                                    Now playing
                                  </Badge>
                                )}
                              </button>
                            );
                          })}
                          {!section.lectures.length && (
                            <p className="px-3 py-2 text-sm text-muted-foreground">
                              No lectures in this section yet.
                            </p>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </ScrollArea>
          ) : (
            <ScrollArea className="h-[calc(100vh-121px)]">
              <Accordion
                type="multiple"
                defaultValue={[fallbackSections[0].id]}
                className="w-full"
              >
                {fallbackSections.map((section) => (
                  <AccordionItem
                    value={section.id}
                    key={section.id}
                    className="px-5"
                  >
                    <AccordionTrigger className="py-5 hover:no-underline">
                      <div className="min-w-0 pr-3">
                        <p className="text-left text-sm font-semibold leading-5">
                          {section.title}
                        </p>
                        <p className="mt-2 text-xs font-normal text-muted-foreground">
                          {section.completed} / {section.lectures}{" "}
                          <span className="px-1">|</span>{" "}
                          {formatDuration(section.duration * 60)}
                        </p>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p className="px-3 text-sm text-muted-foreground">
                        Lecture details are not available in the sample
                        curriculum.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </ScrollArea>
          )}
        </aside>
      </div>
    </main>
  );
}
