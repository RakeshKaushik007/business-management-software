import { CheckCircle, Clock, AlertCircle, UserPlus, FileText, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "task",
    message: "Project Alpha milestone completed",
    time: "5 min ago",
    icon: CheckCircle,
    iconBg: "bg-success/10",
    iconColor: "text-success",
  },
  {
    id: 2,
    type: "employee",
    message: "New employee Sarah Johnson onboarded",
    time: "1 hour ago",
    icon: UserPlus,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    id: 3,
    type: "invoice",
    message: "Invoice #INV-2024-089 paid",
    time: "2 hours ago",
    icon: DollarSign,
    iconBg: "bg-success/10",
    iconColor: "text-success",
  },
  {
    id: 4,
    type: "deadline",
    message: "Report deadline approaching",
    time: "3 hours ago",
    icon: Clock,
    iconBg: "bg-warning/10",
    iconColor: "text-warning",
  },
  {
    id: 5,
    type: "alert",
    message: "Low inventory alert: Office supplies",
    time: "5 hours ago",
    icon: AlertCircle,
    iconBg: "bg-destructive/10",
    iconColor: "text-destructive",
  },
  {
    id: 6,
    type: "document",
    message: "Q4 Financial Report generated",
    time: "6 hours ago",
    icon: FileText,
    iconBg: "bg-info/10",
    iconColor: "text-info",
  },
];

export function RecentActivity() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-md animate-slide-up" style={{ animationDelay: "200ms" }}>
      <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={activity.id}
            className="flex items-start gap-4 animate-fade-in"
            style={{ animationDelay: `${(index + 1) * 100}ms` }}
          >
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full flex-shrink-0",
                activity.iconBg
              )}
            >
              <activity.icon className={cn("h-5 w-5", activity.iconColor)} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {activity.message}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {activity.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
