import { supabase } from "@/integrations/supabase/client";

export type TeacherStatus =
  | { kind: "signed-out" }
  | { kind: "not-teacher"; email: string }
  | { kind: "teacher"; email: string; isPrimary: boolean };

/** Checks the signed-in user against the authorized teachers list (enforced again by RLS). */
export async function getTeacherStatus(): Promise<TeacherStatus> {
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email;
  if (!email) return { kind: "signed-out" };
  const [{ data: isTeacher }, { data: isPrimary }] = await Promise.all([
    supabase.rpc("is_teacher"),
    supabase.rpc("is_primary_teacher"),
  ]);
  if (!isTeacher) return { kind: "not-teacher", email };
  return { kind: "teacher", email, isPrimary: Boolean(isPrimary) };
}

export const NOT_AUTHORIZED = "You are not authorized as a Teacher";
