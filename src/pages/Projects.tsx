import { useState } from "react";
import { Plus, Calendar, MoreVertical, Clock, CheckCircle2, AlertCircle, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProjects, useTasks, useUpdateTask, Task } from "@/hooks/useProjects";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const statusColumns = [
  { id: "todo", label: "To Do", color: "bg-muted" },
  { id: "in_progress", label: "In Progress", color: "bg-info/20" },
  { id: "review", label: "Review", color: "bg-warning/20" },
  { id: "completed", label: "Completed", color: "bg-success/20" },
];

const priorityColors = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/20 text-warning",
  high: "bg-destructive/20 text-destructive",
  critical: "bg-destructive text-destructive-foreground",
};

export default function Projects() {
  const [viewMode, setViewMode] = useState<"grid" | "kanban">("grid");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const { data: projects, isLoading: loadingProjects } = useProjects();
  const { data: tasks, isLoading: loadingTasks } = useTasks(selectedProjectId || undefined);
  const updateTask = useUpdateTask();

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      await updateTask.mutateAsync({ id: taskId, status: newStatus });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const getTasksByStatus = (status: string) => {
    return tasks?.filter((task) => task.status === status) || [];
  };

  const projectStats = {
    total: projects?.length || 0,
    inProgress: projects?.filter((p) => p.status === "in_progress").length || 0,
    completed: projects?.filter((p) => p.status === "completed").length || 0,
    onHold: projects?.filter((p) => p.status === "on_hold").length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="module-header">Project Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage all your projects</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 border border-border">
            <button
              onClick={() => { setViewMode("grid"); setSelectedProjectId(null); }}
              className={cn("px-3 py-1.5 rounded text-sm font-medium transition-all", viewMode === "grid" ? "bg-card shadow" : "text-muted-foreground")}
            >
              Projects
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={cn("px-3 py-1.5 rounded text-sm font-medium transition-all", viewMode === "kanban" ? "bg-card shadow" : "text-muted-foreground")}
            >
              Kanban
            </button>
          </div>
          <Button className="shadow-glow">
            <Plus className="h-4 w-4 mr-2" />
            New Project
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up">
        {[
          { label: "Total Projects", value: projectStats.total, color: "from-primary to-blue-400" },
          { label: "In Progress", value: projectStats.inProgress, color: "from-info to-cyan-400" },
          { label: "Completed", value: projectStats.completed, color: "from-success to-emerald-400" },
          { label: "On Hold", value: projectStats.onHold, color: "from-warning to-amber-400" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
            <div className={cn("h-1 w-12 rounded-full bg-gradient-to-r mt-2", stat.color)} />
          </div>
        ))}
      </div>

      {viewMode === "grid" ? (
        /* Project Grid */
        loadingProjects ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up">
            {projects?.map((project, index) => (
              <div
                key={project.id}
                onClick={() => { setSelectedProjectId(project.id); setViewMode("kanban"); }}
                className="rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="h-1.5 w-full bg-muted">
                  <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${project.progress}%` }} />
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{project.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{project.description}</p>
                  <div className="flex items-center gap-2 mt-4">
                    <span className={cn("status-badge", project.status === "completed" ? "success" : project.status === "in_progress" ? "info" : "warning")}>
                      {project.status.replace("_", " ")}
                    </span>
                    <span className={cn("status-badge", project.priority === "high" || project.priority === "critical" ? "destructive" : "warning")}>
                      {project.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {project.end_date ? format(new Date(project.end_date), "MMM d") : "No deadline"}
                    </div>
                    <span className="text-sm font-medium">{project.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Kanban Board */
        <div className="animate-slide-up">
          {selectedProjectId && (
            <div className="mb-4">
              <Button variant="ghost" onClick={() => setSelectedProjectId(null)} className="text-muted-foreground">
                ← Back to all projects
              </Button>
              <h2 className="text-lg font-semibold mt-2">
                {projects?.find(p => p.id === selectedProjectId)?.name || "All Tasks"}
              </h2>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statusColumns.map((column) => (
              <div
                key={column.id}
                className={cn("rounded-xl p-4 min-h-[400px]", column.color)}
                onDrop={(e) => handleDrop(e, column.id)}
                onDragOver={handleDragOver}
              >
                <h3 className="font-semibold text-foreground mb-4 flex items-center justify-between">
                  {column.label}
                  <span className="text-xs bg-background/50 px-2 py-1 rounded-full">
                    {getTasksByStatus(column.id).length}
                  </span>
                </h3>
                <div className="space-y-3">
                  {loadingTasks ? (
                    [...Array(2)].map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
                  ) : (
                    getTasksByStatus(column.id).map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-card rounded-lg p-3 border border-border shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-start gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground text-sm">{task.title}</p>
                            {task.description && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                            )}
                            <div className="flex items-center gap-2 mt-2">
                              <span className={cn("text-xs px-2 py-0.5 rounded-full", priorityColors[task.priority as keyof typeof priorityColors])}>
                                {task.priority}
                              </span>
                              {task.due_date && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {format(new Date(task.due_date), "MMM d")}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
