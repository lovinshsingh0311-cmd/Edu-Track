import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { teachersQuery } from "@/lib/queries";

export const Route = createFileRoute("/admin/settings")({ component: SettingsPage });

function SettingsPage() {
  const { teacher } = Route.useRouteContext();
  const isPrimary = teacher.kind === "teacher" && teacher.isPrimary;
  const qc = useQueryClient();
  const teachers = useQuery(teachersQuery).data ?? [];
  const [email, setEmail] = useState("");

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("authorized_teachers").insert({ email: email.trim().toLowerCase() });
      if (error) throw error;
    },
    onSuccess: () => { setEmail(""); toast.success("Teacher added"); void qc.invalidateQueries({ queryKey: ["teachers"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async (em: string) => {
      const { error } = await supabase.from("authorized_teachers").delete().eq("email", em);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Teacher removed"); void qc.invalidateQueries({ queryKey: ["teachers"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader title="Settings" subtitle="Institute access and preferences." />
      <section className="rounded-2xl border bg-card p-6">
        <h2 className="font-serif text-2xl">Authorized Teachers</h2>
        <p className="mt-1 text-sm text-muted-foreground">Up to two emails can open the control panel. Both have full access.</p>
        <ul className="mt-6 divide-y">
          {teachers.map((t) => (
            <li key={t.email} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <span className="truncate">{t.email}</span>
              {t.is_primary ? (
                <Badge>Primary</Badge>
              ) : isPrimary ? (
                <Button variant="outline" size="sm" onClick={() => { if (confirm(`Remove ${t.email}?`)) remove.mutate(t.email); }}>Remove</Button>
              ) : (
                <Badge variant="secondary">Teacher</Badge>
              )}
            </li>
          ))}
        </ul>
        {isPrimary && teachers.length < 2 && (
          <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
            <Input type="email" required placeholder="second.teacher@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit" disabled={add.isPending}>Add teacher</Button>
          </form>
        )}
        {!isPrimary && <p className="mt-6 text-sm text-muted-foreground">Only the primary teacher can change this list.</p>}
      </section>
    </>
  );
}
