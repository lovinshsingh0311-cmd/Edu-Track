import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Users, Megaphone } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EduTrack — Attendance & Parent Engagement" },
      { name: "description", content: "A calm, modern way for coaching institutes to track attendance and keep parents informed." },
      { property: "og:title", content: "EduTrack" },
      { property: "og:description", content: "Attendance and parent engagement for coaching institutes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const features = [
    { icon: Users, title: "Students & batches", text: "Unique student IDs and tidy batches." },
    { icon: CalendarCheck, title: "Daily attendance", text: "Mark a whole batch in seconds." },
    { icon: Megaphone, title: "Announcements", text: "Share notices with every family." },
  ];
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-serif text-2xl font-semibold text-primary">EduTrack</span>
        <Button asChild variant="ghost"><Link to="/login">Teacher login</Link></Button>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-28">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">For coaching institutes</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl font-medium leading-[1.05] text-foreground md:text-7xl">
          Every class, every student, <em className="text-primary">accounted for.</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          EduTrack keeps attendance, batches and parent updates in one quiet, focused place.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link to="/login">Open the control panel</Link></Button>
        </div>
        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-6">
              <f.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-4 font-serif text-xl">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
