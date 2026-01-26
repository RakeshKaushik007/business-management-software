import { Settings2, Clock, CheckCircle2, AlertCircle, Play, Pause, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const workflows = [
  {
    id: 1,
    name: "Purchase Order Approval",
    description: "Multi-level approval for purchase orders above $5,000",
    status: "active",
    steps: 4,
    completedToday: 12,
    pending: 3,
  },
  {
    id: 2,
    name: "Employee Onboarding",
    description: "Complete onboarding workflow for new hires",
    status: "active",
    steps: 8,
    completedToday: 2,
    pending: 1,
  },
  {
    id: 3,
    name: "Expense Reimbursement",
    description: "Approval flow for employee expense claims",
    status: "active",
    steps: 3,
    completedToday: 28,
    pending: 7,
  },
  {
    id: 4,
    name: "Leave Request",
    description: "Employee leave application and approval process",
    status: "paused",
    steps: 2,
    completedToday: 0,
    pending: 15,
  },
];

const pendingApprovals = [
  { id: 1, type: "Purchase Order", item: "PO-2024-156", requestor: "Sarah Johnson", amount: 12500, date: "Jan 24" },
  { id: 2, type: "Expense Claim", item: "EXP-2024-089", requestor: "Michael Chen", amount: 450, date: "Jan 24" },
  { id: 3, type: "Leave Request", item: "LR-2024-034", requestor: "Emily Davis", amount: null, date: "Jan 23" },
  { id: 4, type: "Purchase Order", item: "PO-2024-155", requestor: "James Wilson", amount: 8900, date: "Jan 23" },
];

export default function Operations() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="animate-fade-in">
        <h1 className="module-header">Operations Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage workflows, processes, and approvals
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "Active Workflows", value: "12", icon: Settings2, color: "from-primary to-blue-400" },
          { label: "Pending Approvals", value: "26", icon: Clock, color: "from-warning to-amber-400" },
          { label: "Completed Today", value: "42", icon: CheckCircle2, color: "from-success to-emerald-400" },
          { label: "Issues", value: "3", icon: AlertCircle, color: "from-destructive to-rose-400" },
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
              </div>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br", stat.color)}>
                <stat.icon className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workflows */}
        <div className="rounded-xl border border-border bg-card p-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <h3 className="text-lg font-semibold text-foreground mb-4">Active Workflows</h3>
          <div className="space-y-4">
            {workflows.map((workflow, index) => (
              <div
                key={workflow.id}
                className="p-4 rounded-lg border border-border hover:border-primary/30 transition-all animate-fade-in"
                style={{ animationDelay: `${(index + 1) * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-foreground">{workflow.name}</h4>
                    <p className="text-sm text-muted-foreground mt-0.5">{workflow.description}</p>
                  </div>
                  <span
                    className={cn(
                      "status-badge",
                      workflow.status === "active" && "success",
                      workflow.status === "paused" && "warning"
                    )}
                  >
                    {workflow.status}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{workflow.steps} steps</span>
                    <span className="text-success">{workflow.completedToday} completed</span>
                    <span className="text-warning">{workflow.pending} pending</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {workflow.status === "active" ? (
                      <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <Pause className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ) : (
                      <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <Play className="h-4 w-4 text-muted-foreground" />
                      </button>
                    )}
                    <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                      <RotateCcw className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending approvals */}
        <div className="rounded-xl border border-border bg-card p-6 animate-slide-up" style={{ animationDelay: "300ms" }}>
          <h3 className="text-lg font-semibold text-foreground mb-4">Pending Approvals</h3>
          <div className="space-y-4">
            {pendingApprovals.map((approval, index) => (
              <div
                key={approval.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/30 transition-all animate-fade-in"
                style={{ animationDelay: `${(index + 1) * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{approval.item}</p>
                    <p className="text-sm text-muted-foreground">
                      {approval.type} • {approval.requestor}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {approval.amount && (
                    <p className="font-semibold text-foreground">${approval.amount.toLocaleString()}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{approval.date}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            View All Pending Approvals
          </button>
        </div>
      </div>
    </div>
  );
}
