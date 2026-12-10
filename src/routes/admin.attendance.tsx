import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { attendanceQuery, batchesQuery, studentsQuery, today } from "@/lib/queries";

export const Route = createFileRoute("/admin/attendance")({ component: Attendance });

type Status = "present" | "absent" | "late";
const STATUSES: { value: Status; label: string; cls: string }[] = [
  { value: "present", label: "Present", cls: "bg-success text-primary-foreground border-success" },
  { value: "late", label: "Late", cls: "bg-warning text-foreground border-warning" },
  { value: "absent", label: "Absent", cls: "bg-destructive text-destructive-foreground border-destructive" },
];

function Attendance() {
  const qc = useQueryClient();
  const [date, setDate] = useState(today());
  const [batch, setBatch] = useState("all");
  const students = useQuery(studentsQuery).data ?? [];
  const batches = useQuery(batchesQuery).data ?? [];
  const existing = useQuery(attendanceQuery(date)).data;
  const [marks, setMarks] = useState<Record<string, Status>>({});

  useEffect(() => {
    const m: Record<string, Status> = {};
    for (const a of existing ?? []) m[a.student_id] = a.status as Status;
    setMarks(m);
  }, [existing]);

  const list = students.filter((s) => batch === "all" || s.batch_id === batch);

  const save = useMutation({
    mutationFn: async () => {
      const rows = list.filter((s) => marks[s.id]).map((s) => ({ student_id: s.id, date, status: marks[s.id] as Status }));
      if (!rows.length) throw new Error("Mark at least one student");
      const { error } = await supabase.from("attendance").upsert(rows, { onConflict: "student_id,date" });
      if (error) throw error;
      return rows.length;
    },
    onSuccess: (n) => { toast.success(`Saved attendance for ${n} students`); void qc.invalidateQueries({ queryKey: ["attendance"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  function markAll(s: Status) {
    const m = { ...marks };
    for (const st of list) m[st.id] = s;
    setMarks(m);
  }

  return (
    <>
      <PageHeader title="Attendance" subtitle="Mark individually or the whole batch at once." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />
        <Select value={batch} onValueChange={setBatch}>
          <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All batches</SelectItem>
            {batches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => markAll("present")}>All present</Button>
          <Button variant="outline" size="sm" onClick={() => markAll("absent")}>All absent</Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {list.map((s) => (
          <div key={s.id} className="grid grid-cols-1 gap-3 border-b px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="truncate font-medium">{s.full_name}</p>
              <p className="font-mono text-xs text-muted-foreground">{s.student_code}</p>
            </div>
            <div className="flex gap-2" role="group" aria-label={`Attendance for ${s.full_name}`}>
              {STATUSES.map((st) => (
                <button
                  key={st.value}
                  type="button"
                  aria-pressed={marks[s.id] === st.value}
                  onClick={() => setMarks({ ...marks, [s.id]: st.value })}
                  className={cn("rounded-full border px-3 py-1 text-sm transition-colors", marks[s.id] === st.value ? st.cls : "bg-background text-muted-foreground hover:bg-muted")}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {!list.length && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No students in this batch.</p>}
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={() => save.mutate()} disabled={save.isPending}>Save attendance</Button>
      </div>
    </>
  );
}
