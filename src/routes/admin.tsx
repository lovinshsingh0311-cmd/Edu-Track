import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, Users, Layers, CalendarCheck, Megaphone, Settings, LogOut, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getTeacherStatus, NOT_AUTHORIZED } from "@/lib/teacher";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const status = await getTeacherStatus();
    if (status.kind === "signed-out") throw redirect({ to: "/login" });
    return { teacher: status };
  },
  head: () => ({ meta: [{ title: "Control Panel — EduTrack" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/batches", label: "Classes & Batches", icon: Layers },
  { to: "/admin/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function AdminLayout() {
  const { teacher } = Route.useRouteContext();
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/login", replace: true });
  }

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("edutrack-theme", next ? "dark" : "light");
    setDark(next);
  }

  if (teacher.kind !== "teacher") {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4 text-center">
        <div>
          <h1 className="font-serif text-3xl">{NOT_AUTHORIZED}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Signed in as {teacher.email}.</p>
          <Button className="mt-6" onClick={() => void logout().then(() => router.invalidate())}>Sign out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b bg-sidebar md:sticky md:top-0 md:flex md:h-screen md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <span className="font-serif text-xl font-semibold text-primary">EduTrack</span>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle dark mode">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: "exact" in item }}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent font-medium text-sidebar-accent-foreground" }}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t px-5 py-4 md:block">
          <p className="truncate text-xs text-muted-foreground">{teacher.email}</p>
          <button onClick={() => void logout()} className="mt-2 flex items-center gap-2 text-sm text-foreground hover:text-primary">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl px-5 py-8 md:px-10 md:py-12">
        <Outlet />
        <button onClick={() => void logout()} className="mt-12 flex items-center gap-2 text-sm text-muted-foreground md:hidden">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </main>
    </div>
  );
}
