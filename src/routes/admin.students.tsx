import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { batchesQuery, studentsQuery } from "@/lib/queries";

export const Route = createFileRoute("/admin/students")({ component: Students });

function Students() {
  const qc = useQueryClient();
  const students = useQuery(studentsQuery).data ?? [];
  const batches = useQuery(batchesQuery).data ?? [];
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ full_name: "", batch_id: "", parent_name: "", parent_phone: "" });

  const add = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .insert({ full_name: form.full_name, batch_id: form.batch_id || null, parent_name: form.parent_name || null, parent_phone: form.parent_phone || null })
        .select("student_code")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (d) => {
      toast.success(`Student added — ID ${d.student_code}`);
      setForm({ full_name: "", batch_id: "", parent_name: "", parent_phone: "" });
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["students"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("students").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["students"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const q = search.toLowerCase();
  const list = students.filter((s) => s.full_name.toLowerCase().includes(q) || s.student_code.toLowerCase().includes(q));

  return (
    <>
      <PageHeader title="Students" subtitle={`${students.length} enrolled`}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button>Add student</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle className="font-serif text-2xl">New student</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
              <div className="space-y-2"><Label htmlFor="sn">Full name</Label><Input id="sn" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
              <div className="space-y-2">
                <Label>Batch</Label>
                <Select value={form.batch_id} onValueChange={(v) => setForm({ ...form, batch_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose a batch" /></SelectTrigger>
                  <SelectContent>{batches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="pn">Parent name</Label><Input id="pn" value={form.parent_name} onChange={(e) => setForm({ ...form, parent_name: e.target.value })} /></div>
                <div className="space-y-2"><Label htmlFor="pp">Parent mobile</Label><Input id="pp" type="tel" value={form.parent_phone} onChange={(e) => setForm({ ...form, parent_phone: e.target.value })} /></div>
              </div>
              <p className="text-xs text-muted-foreground">A unique ID like EDU-2026-0001 is created automatically.</p>
              <Button type="submit" className="w-full" disabled={add.isPending}>Save student</Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Input placeholder="Search by name or ID" value={search} onChange={(e) => setSearch(e.target.value)} className="mb-4 max-w-sm" />
      <div className="overflow-hidden rounded-2xl border bg-card">
        {list.map((s) => (
          <div key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_160px_160px_auto]">
            <div className="min-w-0">
              <p className="truncate font-medium">{s.full_name}</p>
              <p className="font-mono text-xs text-muted-foreground">{s.student_code}</p>
            </div>
            <p className="hidden truncate text-sm text-muted-foreground sm:block">{s.batches?.name ?? "No batch"}</p>
            <p className="hidden truncate text-sm text-muted-foreground sm:block">{s.parent_phone ?? "—"}</p>
            <Button variant="ghost" size="icon" aria-label={`Remove ${s.full_name}`} onClick={() => { if (confirm(`Remove ${s.full_name}?`)) remove.mutate(s.id); }}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {!list.length && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No students found.</p>}
      </div>
    </>
  );
}
