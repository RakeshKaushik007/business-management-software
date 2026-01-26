import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  check_in: string;
  check_out: string | null;
  check_in_location: { lat: number; lng: number; address?: string } | null;
  check_out_location: { lat: number; lng: number; address?: string } | null;
  check_in_photo_url: string | null;
  check_out_photo_url: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  employee?: {
    full_name: string;
    employee_id: string;
    department: string;
  };
}

export function useAttendance(employeeId?: string) {
  return useQuery({
    queryKey: ["attendance", employeeId],
    queryFn: async () => {
      let query = supabase
        .from("attendance")
        .select(`
          *,
          employee:employees(full_name, employee_id, department)
        `)
        .order("check_in", { ascending: false });

      if (employeeId) {
        query = query.eq("employee_id", employeeId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as AttendanceRecord[];
    },
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      employeeId,
      location,
      photoUrl,
    }: {
      employeeId: string;
      location?: { lat: number; lng: number; address?: string };
      photoUrl?: string;
    }) => {
      const { data, error } = await supabase
        .from("attendance")
        .insert({
          employee_id: employeeId,
          check_in_location: location,
          check_in_photo_url: photoUrl,
          status: "present",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      toast.success("Checked in successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to check in: ${error.message}`);
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      attendanceId,
      location,
      photoUrl,
    }: {
      attendanceId: string;
      location?: { lat: number; lng: number; address?: string };
      photoUrl?: string;
    }) => {
      const { data, error } = await supabase
        .from("attendance")
        .update({
          check_out: new Date().toISOString(),
          check_out_location: location,
          check_out_photo_url: photoUrl,
        })
        .eq("id", attendanceId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      toast.success("Checked out successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to check out: ${error.message}`);
    },
  });
}

export function useTodayAttendance(employeeId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return useQuery({
    queryKey: ["attendance", "today", employeeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("employee_id", employeeId)
        .gte("check_in", today.toISOString())
        .order("check_in", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as AttendanceRecord | null;
    },
    enabled: !!employeeId,
  });
}
