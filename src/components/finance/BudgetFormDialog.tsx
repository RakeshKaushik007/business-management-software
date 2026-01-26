import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateBudget, useUpdateBudget, type Budget } from "@/hooks/useBudgets";
import { toast } from "sonner";

const departments = [
  "Engineering",
  "Sales",
  "Marketing",
  "HR",
  "Finance",
  "Operations",
  "IT",
  "General",
];

const budgetSchema = z.object({
  name: z.string().min(1, "Budget name is required"),
  department: z.string().optional(),
  fiscal_year: z.coerce.number().min(2020).max(2100),
  allocated_amount: z.coerce.number().min(0, "Amount must be positive"),
  spent_amount: z.coerce.number().min(0).optional(),
  status: z.enum(["active", "inactive", "closed"]),
});

type BudgetFormData = z.infer<typeof budgetSchema>;

interface BudgetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget?: Budget | null;
}

export function BudgetFormDialog({ open, onOpenChange, budget }: BudgetFormDialogProps) {
  const createBudget = useCreateBudget();
  const updateBudget = useUpdateBudget();
  
  const form = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      name: "",
      department: "",
      fiscal_year: new Date().getFullYear(),
      allocated_amount: 0,
      spent_amount: 0,
      status: "active",
    },
  });

  useEffect(() => {
    if (budget) {
      form.reset({
        name: budget.name,
        department: budget.department || "",
        fiscal_year: budget.fiscal_year,
        allocated_amount: Number(budget.allocated_amount),
        spent_amount: Number(budget.spent_amount || 0),
        status: budget.status as BudgetFormData["status"],
      });
    } else {
      form.reset({
        name: "",
        department: "",
        fiscal_year: new Date().getFullYear(),
        allocated_amount: 0,
        spent_amount: 0,
        status: "active",
      });
    }
  }, [budget, form]);

  const onSubmit = async (data: BudgetFormData) => {
    try {
      const payload = {
        name: data.name,
        fiscal_year: data.fiscal_year,
        allocated_amount: data.allocated_amount,
        spent_amount: data.spent_amount || 0,
        status: data.status,
        department: data.department || null,
      };
      
      if (budget) {
        await updateBudget.mutateAsync({ id: budget.id, ...payload });
        toast.success("Budget updated successfully");
      } else {
        await createBudget.mutateAsync(payload);
        toast.success("Budget created successfully");
      }
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to save budget");
    }
  };

  const allocated = form.watch("allocated_amount");
  const spent = form.watch("spent_amount");
  const remaining = (Number(allocated) || 0) - (Number(spent) || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{budget ? "Edit Budget" : "Create Budget"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Budget Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g., Q1 Marketing Budget" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fiscal_year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fiscal Year</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="allocated_amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Allocated ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="spent_amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Spent ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <label className="text-sm font-medium">Remaining ($)</label>
                <Input 
                  type="number" 
                  value={remaining.toFixed(2)} 
                  readOnly 
                  className="bg-muted" 
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createBudget.isPending || updateBudget.isPending}>
                {budget ? "Update" : "Create"} Budget
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
