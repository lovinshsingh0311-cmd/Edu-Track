import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { announcementsQuery } from "@/lib/queries";

export const Route = createFileRoute("/admin/announcements")({ component: Announcements });

function Announcements() {
  const qc = useQueryClient();
  const items = useQuery(announcementsQuery).data ?? [];
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const post = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("announcements").insert({ title, body });
      if (error) throw error;
    },
    onSuccess: () => { setTitle(""); setBody(""); toast.success("Announcement posted"); void qc.invalidateQueries({ queryKey: ["announcements"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["announcements"] }),
  });
  return (
    <>
      <PageHeader title="Announcements" subtitle="Notices for students and parents." />
      <form className="mb-8 space-y-3 rounded-2xl border bg-card p-5" onSubmit={(e) => { e.preventDefault(); post.mutate(); }}>
        <Input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea required placeholder="Write your announcement…" rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
        <div className="flex justify-end"><Button type="submit" disabled={post.isPending}>Post</Button></div>
      </form>
      <div className="space-y-4">
        {items.map((a) => (
          <article key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-2xl border bg-card p-5">
            <div className="min-w-0">
              <h3 className="font-serif text-xl">{a.title}</h3>
              <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</p>
              <p className="mt-3 whitespace-pre-wrap text-sm">{a.body}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Delete announcement" onClick={() => remove.mutate(a.id)}><Trash2 className="h-4 w-4" /></Button>
          </article>
        ))}
      </div>
    </>
  );
}
