import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { batchesQuery, studentsQuery } from "@/lib/queries";

export const Route = createFileRoute("/admin/batches")({ component: Batches });

function Batches() {
  const qc = useQueryClient();
  const batches = useQuery(batchesQuery).data ?? [];
  const students = useQuery(studentsQuery).data ?? [];
  const [name, setName] = useState("");
  const [schedule, setSchedule] = useState("");

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("batches").insert({ name, schedule: schedule || null });
      if (error) throw error;
    },
    onSuccess: () => { setName(""); setSchedule(""); toast.success("Batch created"); void qc.invalidateQueries({ queryKey: ["batches"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("batches").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["batches"] }); void qc.invalidateQueries({ queryKey: ["students"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader title="Classes & Batches" subtitle="Group students for attendance and notices." />
      <form className="mb-8 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
        <Input required placeholder="Batch name, e.g. Class 10 — Maths" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Schedule, e.g. Mon/Wed 5 PM" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
        <Button type="submit" disabled={add.isPending}>Create batch</Button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2">
        {batches.map((b) => (
          <div key={b.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-2xl border bg-card p-5">
            <div className="min-w-0">
              <h3 className="truncate font-serif text-xl">{b.name}</h3>
              <p className="text-sm text-muted-foreground">{b.schedule ?? "No schedule set"}</p>
              <p className="mt-3 text-sm">{students.filter((s) => s.batch_id === b.id).length} students</p>
            </div>
            <Button variant="ghost" size="icon" aria-label={`Delete ${b.name}`} onClick={() => { if (confirm(`Delete ${b.name}?`)) remove.mutate(b.id); }}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {!batches.length && <p className="text-sm text-muted-foreground">No batches yet.</p>}
      </div>
    </>
  );
}
