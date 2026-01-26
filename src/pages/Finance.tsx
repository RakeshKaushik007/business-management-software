import { useState, useMemo } from "react";
import { 
  DollarSign, 
  TrendingUp, 
  CreditCard, 
  Receipt, 
  PiggyBank,
  ArrowUpRight, 
  ArrowDownRight, 
  Plus,
  Edit2,
  Trash2,
  FileText,
  Wallet
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInvoices, useDeleteInvoice } from "@/hooks/useInvoices";
import { useExpenses, useDeleteExpense } from "@/hooks/useExpenses";
import { useBudgets, useDeleteBudget } from "@/hooks/useBudgets";
import { InvoiceFormDialog } from "@/components/finance/InvoiceFormDialog";
import { ExpenseFormDialog } from "@/components/finance/ExpenseFormDialog";
import { BudgetFormDialog } from "@/components/finance/BudgetFormDialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Finance() {
  const [activeTab, setActiveTab] = useState("overview");
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [selectedBudget, setSelectedBudget] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string } | null>(null);

  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const { data: expenses, isLoading: expensesLoading } = useExpenses();
  const { data: budgets, isLoading: budgetsLoading } = useBudgets();
  
  const deleteInvoice = useDeleteInvoice();
  const deleteExpense = useDeleteExpense();
  const deleteBudget = useDeleteBudget();

  // Calculate statistics
  const stats = useMemo(() => {
    const totalRevenue = invoices?.filter(i => i.status === 'paid').reduce((sum, i) => sum + Number(i.total_amount), 0) || 0;
    const pendingInvoices = invoices?.filter(i => i.status === 'pending' || i.status === 'sent').reduce((sum, i) => sum + Number(i.total_amount), 0) || 0;
    const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
    const approvedExpenses = expenses?.filter(e => e.status === 'approved' || e.status === 'paid').reduce((sum, e) => sum + Number(e.amount), 0) || 0;
    const netProfit = totalRevenue - approvedExpenses;
    const pendingInvoiceCount = invoices?.filter(i => i.status === 'pending' || i.status === 'sent').length || 0;
    
    return { totalRevenue, pendingInvoices, totalExpenses, approvedExpenses, netProfit, pendingInvoiceCount };
  }, [invoices, expenses]);

  // Monthly data for charts
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      revenue: Math.floor(Math.random() * 50000) + 30000,
      expenses: Math.floor(Math.random() * 30000) + 20000,
    }));
  }, []);

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      if (deleteConfirm.type === 'invoice') {
        await deleteInvoice.mutateAsync(deleteConfirm.id);
        toast.success("Invoice deleted");
      } else if (deleteConfirm.type === 'expense') {
        await deleteExpense.mutateAsync(deleteConfirm.id);
        toast.success("Expense deleted");
      } else if (deleteConfirm.type === 'budget') {
        await deleteBudget.mutateAsync(deleteConfirm.id);
        toast.success("Budget deleted");
      }
    } catch (error) {
      toast.error("Failed to delete");
    }
    setDeleteConfirm(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': case 'approved': case 'active': case 'reimbursed': return 'success';
      case 'pending': case 'sent': case 'draft': return 'warning';
      case 'overdue': case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="animate-fade-in flex justify-between items-start">
        <div>
          <h1 className="module-header">Accounting & Finance</h1>
          <p className="text-muted-foreground mt-1">
            Track invoices, expenses, and budget management
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "Total Revenue", value: `$${(stats.totalRevenue / 1000).toFixed(1)}K`, change: "+15.3%", positive: true, icon: DollarSign, color: "from-success to-emerald-400" },
          { label: "Total Expenses", value: `$${(stats.totalExpenses / 1000).toFixed(1)}K`, change: `${expenses?.length || 0} items`, positive: false, icon: CreditCard, color: "from-destructive to-rose-400" },
          { label: "Net Profit", value: `$${(stats.netProfit / 1000).toFixed(1)}K`, change: stats.netProfit >= 0 ? "+ve" : "-ve", positive: stats.netProfit >= 0, icon: TrendingUp, color: "from-primary to-blue-400" },
          { label: "Pending Invoices", value: `$${(stats.pendingInvoices / 1000).toFixed(1)}K`, change: `${stats.pendingInvoiceCount} invoices`, positive: null, icon: Receipt, color: "from-warning to-amber-400" },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className="stat-card animate-fade-in"
            style={{ animationDelay: `${(index + 1) * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                <p className={cn(
                  "text-sm mt-1",
                  stat.positive === true && "text-success",
                  stat.positive === false && "text-destructive",
                  stat.positive === null && "text-muted-foreground"
                )}>
                  {stat.change}
                </p>
              </div>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br", stat.color)}>
                <stat.icon className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="animate-slide-up" style={{ animationDelay: "200ms" }}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Revenue vs Expenses</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      className="text-muted-foreground"
                      tickFormatter={(value) => `$${value / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.75rem",
                      }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--success))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expenses"
                      stroke="hsl(var(--destructive))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--destructive))", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-success" />
                  <span className="text-sm text-muted-foreground">Revenue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-destructive" />
                  <span className="text-sm text-muted-foreground">Expenses</span>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {invoices?.slice(0, 5).map((invoice, index) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between animate-fade-in"
                    style={{ animationDelay: `${(index + 1) * 50}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center",
                        invoice.status === "paid" ? "bg-success/10" : "bg-warning/10"
                      )}>
                        {invoice.status === "paid" ? (
                          <ArrowUpRight className="h-5 w-5 text-success" />
                        ) : (
                          <FileText className="h-5 w-5 text-warning" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground truncate max-w-[140px]">
                          {invoice.invoice_number}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(invoice.created_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <span className={cn(
                      "font-semibold",
                      invoice.status === "paid" ? "text-success" : "text-foreground"
                    )}>
                      ${Number(invoice.total_amount).toLocaleString()}
                    </span>
                  </div>
                ))}
                {(!invoices || invoices.length === 0) && (
                  <p className="text-center text-muted-foreground py-4">No invoices yet</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setSelectedInvoice(null); setInvoiceDialogOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Create Invoice
            </Button>
          </div>
          
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Tax</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoicesLoading ? (
                    <tr><td colSpan={8} className="text-center py-8">Loading...</td></tr>
                  ) : invoices?.length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-8 text-muted-foreground">No invoices found</td></tr>
                  ) : invoices?.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="font-medium text-foreground">{invoice.invoice_number}</td>
                      <td>{(invoice as any).customer?.company_name || 'N/A'}</td>
                      <td>${Number(invoice.amount).toLocaleString()}</td>
                      <td>${Number(invoice.tax_amount || 0).toLocaleString()}</td>
                      <td className="font-semibold">${Number(invoice.total_amount).toLocaleString()}</td>
                      <td>
                        <span className={cn("status-badge", getStatusColor(invoice.status))}>
                          {invoice.status}
                        </span>
                      </td>
                      <td>{invoice.due_date ? format(new Date(invoice.due_date), 'MMM dd, yyyy') : 'N/A'}</td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => { setSelectedInvoice(invoice); setInvoiceDialogOpen(true); }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteConfirm({ type: 'invoice', id: invoice.id })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setSelectedExpense(null); setExpenseDialogOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Submit Expense
            </Button>
          </div>
          
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Vendor</th>
                    <th>Submitted By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expensesLoading ? (
                    <tr><td colSpan={7} className="text-center py-8">Loading...</td></tr>
                  ) : expenses?.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No expenses found</td></tr>
                  ) : expenses?.map((expense) => (
                    <tr key={expense.id}>
                      <td className="font-medium text-foreground">{expense.category}</td>
                      <td className="font-semibold text-destructive">${Number(expense.amount).toLocaleString()}</td>
                      <td>{expense.vendor || 'N/A'}</td>
                      <td>{(expense as any).submitted_by_employee?.full_name || 'N/A'}</td>
                      <td>{format(new Date(expense.expense_date), 'MMM dd, yyyy')}</td>
                      <td>
                        <span className={cn("status-badge", getStatusColor(expense.status))}>
                          {expense.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => { setSelectedExpense(expense); setExpenseDialogOpen(true); }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteConfirm({ type: 'expense', id: expense.id })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Budgets Tab */}
        <TabsContent value="budgets" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setSelectedBudget(null); setBudgetDialogOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Create Budget
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgetsLoading ? (
              <p className="col-span-full text-center py-8">Loading...</p>
            ) : budgets?.length === 0 ? (
              <p className="col-span-full text-center py-8 text-muted-foreground">No budgets found</p>
            ) : budgets?.map((budget) => {
              const percentSpent = budget.allocated_amount > 0 
                ? (Number(budget.spent_amount || 0) / Number(budget.allocated_amount)) * 100 
                : 0;
              const isOverBudget = percentSpent > 100;
              
              return (
                <div key={budget.id} className="rounded-xl border border-border bg-card p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-semibold text-foreground">{budget.name}</h4>
                      <p className="text-sm text-muted-foreground">{budget.department || 'General'} • FY{budget.fiscal_year}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setSelectedBudget(budget); setBudgetDialogOpen(true); }}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteConfirm({ type: 'budget', id: budget.id })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Spent</span>
                      <span className={cn("font-medium", isOverBudget ? "text-destructive" : "text-foreground")}>
                        ${Number(budget.spent_amount || 0).toLocaleString()} / ${Number(budget.allocated_amount).toLocaleString()}
                      </span>
                    </div>
                    <Progress 
                      value={Math.min(percentSpent, 100)} 
                      className={cn("h-2", isOverBudget && "[&>div]:bg-destructive")}
                    />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Remaining</span>
                      <span className={cn(
                        "font-medium",
                        Number(budget.remaining_amount || 0) < 0 ? "text-destructive" : "text-success"
                      )}>
                        ${Number(budget.remaining_amount || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-border">
                    <span className={cn("status-badge", getStatusColor(budget.status))}>
                      {budget.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <InvoiceFormDialog
        open={invoiceDialogOpen}
        onOpenChange={setInvoiceDialogOpen}
        invoice={selectedInvoice}
      />
      <ExpenseFormDialog
        open={expenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
        expense={selectedExpense}
      />
      <BudgetFormDialog
        open={budgetDialogOpen}
        onOpenChange={setBudgetDialogOpen}
        budget={selectedBudget}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the {deleteConfirm?.type}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
