import { cn } from "@/lib/utils";

const tasks = [
  {
    id: 1,
    title: "Review Q4 Budget Proposal",
    project: "Finance",
    priority: "high",
    dueDate: "Today",
    progress: 75,
  },
  {
    id: 2,
    title: "Complete Employee Onboarding",
    project: "HR",
    priority: "medium",
    dueDate: "Tomorrow",
    progress: 50,
  },
  {
    id: 3,
    title: "Update Sales Pipeline",
    project: "Sales",
    priority: "high",
    dueDate: "Jan 28",
    progress: 30,
  },
  {
    id: 4,
    title: "Inventory Audit",
    project: "Operations",
    priority: "low",
    dueDate: "Jan 30",
    progress: 10,
  },
];

export function TasksOverview() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-md animate-slide-up" style={{ animationDelay: "300ms" }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">Pending Tasks</h3>
        <span className="text-sm text-muted-foreground">{tasks.length} tasks</span>
      </div>
      <div className="space-y-4">
        {tasks.map((task, index) => (
          <div
            key={task.id}
            className="p-4 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/30 transition-all animate-fade-in"
            style={{ animationDelay: `${(index + 1) * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-foreground truncate">
                  {task.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {task.project}
                </p>
              </div>
              <span
                className={cn(
                  "status-badge ml-2 flex-shrink-0",
                  task.priority === "high" && "destructive",
                  task.priority === "medium" && "warning",
                  task.priority === "low" && "info"
                )}
              >
                {task.priority}
              </span>
            </div>
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-muted-foreground">
                Due: {task.dueDate}
              </span>
              <div className="flex items-center gap-2">
                <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {task.progress}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
