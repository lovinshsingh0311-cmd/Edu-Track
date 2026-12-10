import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const batchesQuery = queryOptions({
  queryKey: ["batches"],
  queryFn: async () => {
    const { data, error } = await supabase.from("batches").select("*").order("name");
    if (error) throw error;
    return data;
  },
});

export const studentsQuery = queryOptions({
  queryKey: ["students"],
  queryFn: async () => {
    const { data, error } = await supabase.from("students").select("*, batches(name)").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const attendanceQuery = (date: string) =>
  queryOptions({
    queryKey: ["attendance", date],
    queryFn: async () => {
      const { data, error } = await supabase.from("attendance").select("*").eq("date", date);
      if (error) throw error;
      return data;
    },
  });

export const announcementsQuery = queryOptions({
  queryKey: ["announcements"],
  queryFn: async () => {
    const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const teachersQuery = queryOptions({
  queryKey: ["teachers"],
  queryFn: async () => {
    const { data, error } = await supabase.from("authorized_teachers").select("*").order("is_primary", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const today = () => new Date().toLocaleDateString("en-CA");
