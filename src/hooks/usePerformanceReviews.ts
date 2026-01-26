import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PerformanceReview {
  id: string;
  employee_id: string;
  reviewer_id: string | null;
  review_period_start: string;
  review_period_end: string;
  rating: number | null;
  goals_achieved: string | null;
  areas_of_improvement: string | null;
  comments: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  employee?: {
    full_name: string;
    employee_id: string;
    position: string;
    department: string;
  };
  reviewer?: {
    full_name: string;
  };
}

export type PerformanceReviewInsert = Omit<PerformanceReview, "id" | "created_at" | "updated_at" | "employee" | "reviewer">;

export function usePerformanceReviews(employeeId?: string) {
  return useQuery({
    queryKey: ["performance-reviews", employeeId],
    queryFn: async () => {
      let query = supabase
        .from("performance_reviews")
        .select(`
          *,
          employee:employees!performance_reviews_employee_id_fkey(full_name, employee_id, position, department),
          reviewer:employees!performance_reviews_reviewer_id_fkey(full_name)
        `)
        .order("review_period_end", { ascending: false });

      if (employeeId) {
        query = query.eq("employee_id", employeeId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as PerformanceReview[];
    },
  });
}

export function useCreatePerformanceReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (review: PerformanceReviewInsert) => {
      const { data, error } = await supabase
        .from("performance_reviews")
        .insert(review)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["performance-reviews"] });
      toast.success("Performance review created successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to create review: ${error.message}`);
    },
  });
}

export function useUpdatePerformanceReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<PerformanceReviewInsert>) => {
      const { data, error } = await supabase
        .from("performance_reviews")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["performance-reviews"] });
      toast.success("Performance review updated successfully");
    },
    onError: (error: Error) => {
      toast.error(`Failed to update review: ${error.message}`);
    },
  });
}
