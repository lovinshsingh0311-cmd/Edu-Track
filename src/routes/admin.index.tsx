import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { attendanceQuery, batchesQuery, studentsQuery, announcementsQuery, today } from "@/lib/queries";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const students = useQuery(studentsQuery).data ?? [];
  const batches = useQuery(batchesQuery).data ?? [];
  const att = useQuery(attendanceQuery(today())).data ?? [];
  const notes = useQuery(announcementsQuery).data ?? [];
  const present = att.filter((a) => a.status !== "absent").length;
  const stats = [
    { label: "Students", value: students.length },
    { label: "Batches", value: batches.length },
    { label: "Present today", value: att.length ? `${present}/${att.length}` : "—" },
    { label: "Absent today", value: att.filter((a) => a.status === "absent").length },
  ];
  return (
    <>
      <PageHeader title="Good day" subtitle={new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className="mt-2 font-serif text-3xl">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">Recently added</h2>
            <Link to="/admin/students" className="text-sm text-primary">All students</Link>
          </div>
          <ul className="mt-4 divide-y">
            {students.slice(0, 5).map((s) => (
              <li key={s.id} className="flex justify-between gap-3 py-2 text-sm">
                <span className="truncate">{s.full_name}</span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">{s.student_code}</span>
              </li>
            ))}
            {!students.length && <li className="py-2 text-sm text-muted-foreground">No students yet.</li>}
          </ul>
        </section>
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">Latest announcements</h2>
            <Link to="/admin/announcements" className="text-sm text-primary">Manage</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {notes.slice(0, 3).map((n) => (
              <li key={n.id}><p className="text-sm font-medium">{n.title}</p><p className="line-clamp-1 text-sm text-muted-foreground">{n.body}</p></li>
            ))}
            {!notes.length && <li className="text-sm text-muted-foreground">Nothing posted yet.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
