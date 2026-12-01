import Link from "next/link";
import {
  BookOpenCheck,
  CircleDollarSign,
  GraduationCap,
  Lightbulb,
  MonitorPlay,
  PencilRuler,
  Rocket,
  UsersRound,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SIGNUP_ROUTE } from "@/utils/routes";

const instructorSignup = `${SIGNUP_ROUTE}&mode=INSTRUCTOR`;

const instructorStats = [
  { value: 40, label: "Students" },
  { value: 25, label: "Languages" },
  { value: 30, label: "Enrollments" },
  { value: 18, label: "Countries" },
  { value: 12, label: "Enterprise customers" },
];

const benefits = [
  {
    icon: PencilRuler,
    title: "Teach your way",
    description:
      "Build a course around your expertise and teach in the format that works for you.",
  },
  {
    icon: Lightbulb,
    title: "Inspire learners",
    description:
      "Help learners explore new interests, develop useful skills, and reach their goals.",
  },
  {
    icon: CircleDollarSign,
    title: "Grow your work",
    description:
      "Share your knowledge with a wider audience and earn from your published courses.",
  },
];

const processSteps = [
  {
    value: "plan",
    title: "Plan your curriculum",
    icon: BookOpenCheck,
    paragraphs: [
      "Start with what you know. Choose a focused topic and organize it into clear, practical lessons.",
      "A thoughtful outline helps learners understand what they will achieve and keeps course creation manageable.",
    ],
  },
  {
    value: "record",
    title: "Record your video",
    icon: Video,
    paragraphs: [
      "Create lessons with the equipment you have. Clear audio, a simple structure, and useful examples go a long way.",
      "You can record and refine your lessons at your own pace before publishing your course.",
    ],
  },
  {
    value: "launch",
    title: "Launch your course",
    icon: Rocket,
    paragraphs: [
      "Review your course details, add a description, and publish when you are ready.",
      "Use your instructor dashboard to keep your course content organized as your teaching grows.",
    ],
  },
];

export default function TeachingInstructionPage() {
  return (
    <main>
      <section className="border-b bg-muted/40">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:px-10 lg:min-h-[34rem] lg:grid-cols-2 lg:py-20">
          <div className="max-w-xl">
            <p className="mb-4 font-medium text-muted-foreground">Teach on Learnify</p>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
              Come teach with us
            </h1>
            <p className="mt-6 text-xl text-muted-foreground">
              Become an instructor and share what you know with learners everywhere.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href={instructorSignup}>Get started</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4" aria-hidden="true">
            <Card className="col-span-2 flex min-h-48 items-center justify-center bg-background">
              <GraduationCap className="size-24 text-primary" strokeWidth={1.25} />
            </Card>
            <Card className="flex min-h-36 items-center justify-center bg-background">
              <BookOpenCheck className="size-14 text-muted-foreground" strokeWidth={1.5} />
            </Card>
            <Card className="flex min-h-36 items-center justify-center bg-background">
              <MonitorPlay className="size-14 text-muted-foreground" strokeWidth={1.5} />
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <h2 className="text-center text-4xl font-bold tracking-tight sm:text-5xl">
          So many reasons to start
        </h2>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader className="items-center text-center">
                <Icon className="mb-3 size-12 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-muted-foreground">
                {description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 text-center sm:grid-cols-2 lg:grid-cols-5 md:px-10">
          {instructorStats.map((stat) => (
            <div key={stat.label}>
              <p className="text-6xl font-bold">{stat.value}</p>
              <p className="mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 md:px-10">
        <h2 className="text-center text-4xl font-bold tracking-tight sm:text-5xl">
          How to begin
        </h2>
        <Tabs defaultValue="plan" className="mx-auto mt-10 max-w-5xl">
          <TabsList className="grid h-auto w-full grid-cols-1 sm:grid-cols-3">
            {processSteps.map((step) => (
              <TabsTrigger key={step.value} value={step.value} className="whitespace-normal py-3">
                {step.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {processSteps.map(({ value, title, icon: Icon, paragraphs }) => (
            <TabsContent key={value} value={value}>
              <Card className="mt-6 grid items-center gap-8 p-6 sm:grid-cols-2 sm:p-10">
                <div className="space-y-5 text-muted-foreground">
                  {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  <p className="font-semibold text-foreground">{title}</p>
                  <p>Learnify provides the tools to build and manage your course from your instructor dashboard.</p>
                </div>
                <div className="flex min-h-64 items-center justify-center rounded-lg bg-muted" aria-hidden="true">
                  <Icon className="size-32 text-primary" strokeWidth={1.25} />
                </div>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section className="border-t bg-muted/40">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-16 text-center md:py-20">
          <UsersRound className="size-12 text-primary" aria-hidden="true" />
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Become an instructor today
          </h2>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Join a community of teachers sharing their knowledge through online learning.
          </p>
          <Button asChild size="lg">
            <Link href={instructorSignup}>Get started</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
