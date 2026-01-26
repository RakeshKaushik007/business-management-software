import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreatePerformanceReview, useUpdatePerformanceReview, PerformanceReview, PerformanceReviewInsert } from "@/hooks/usePerformanceReviews";
import { useEmployees } from "@/hooks/useEmployees";
import { Loader2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface PerformanceReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  review?: PerformanceReview | null;
  employeeId?: string;
}

export function PerformanceReviewDialog({ open, onOpenChange, review, employeeId }: PerformanceReviewDialogProps) {
  const isEditing = !!review;
  const { data: employees } = useEmployees();
  const createReview = useCreatePerformanceReview();
  const updateReview = useUpdatePerformanceReview();

  const [formData, setFormData] = useState<Partial<PerformanceReviewInsert>>({
    employee_id: review?.employee_id || employeeId || "",
    reviewer_id: review?.reviewer_id || null,
    review_period_start: review?.review_period_start || "",
    review_period_end: review?.review_period_end || "",
    rating: review?.rating || null,
    goals_achieved: review?.goals_achieved || "",
    areas_of_improvement: review?.areas_of_improvement || "",
    comments: review?.comments || "",
    status: review?.status || "draft",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isEditing && review) {
      await updateReview.mutateAsync({
        id: review.id,
        ...formData,
      });
    } else {
      await createReview.mutateAsync(formData as PerformanceReviewInsert);
    }

    onOpenChange(false);
  };

  const isLoading = createReview.isPending || updateReview.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Performance Review" : "New Performance Review"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employee_id">Employee</Label>
              <Select
                value={formData.employee_id}
                onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
                disabled={!!employeeId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.full_name} - {emp.position}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reviewer_id">Reviewer</Label>
              <Select
                value={formData.reviewer_id || ""}
                onValueChange={(value) => setFormData({ ...formData, reviewer_id: value || null })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select reviewer" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="review_period_start">Review Period Start</Label>
              <Input
                id="review_period_start"
                type="date"
                value={formData.review_period_start}
                onChange={(e) => setFormData({ ...formData, review_period_start: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="review_period_end">Review Period End</Label>
              <Input
                id="review_period_end"
                type="date"
                value={formData.review_period_end}
                onChange={(e) => setFormData({ ...formData, review_period_end: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={cn(
                      "h-8 w-8 transition-colors",
                      (formData.rating || 0) >= star
                        ? "fill-warning text-warning"
                        : "text-muted-foreground"
                    )}
                  />
                </button>
              ))}
              {formData.rating && (
                <span className="ml-2 text-sm text-muted-foreground">
                  {formData.rating}/5
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goals_achieved">Goals Achieved</Label>
            <Textarea
              id="goals_achieved"
              value={formData.goals_achieved || ""}
              onChange={(e) => setFormData({ ...formData, goals_achieved: e.target.value })}
              placeholder="List major accomplishments and goals met during this period..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="areas_of_improvement">Areas of Improvement</Label>
            <Textarea
              id="areas_of_improvement"
              value={formData.areas_of_improvement || ""}
              onChange={(e) => setFormData({ ...formData, areas_of_improvement: e.target.value })}
              placeholder="Areas where the employee can improve..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comments">Additional Comments</Label>
            <Textarea
              id="comments"
              value={formData.comments || ""}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              placeholder="Any additional feedback or notes..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Update Review" : "Create Review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
