import { Users, FolderKanban, DollarSign, TrendingUp, Package, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { TasksOverview } from "@/components/dashboard/TasksOverview";
import { useAuth } from "@/contexts/AuthContext";
import { useProjects } from "@/hooks/useProjects";
import { useEmployees } from "@/hooks/useEmployees";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user, roles, hasAnyRole } = useAuth();
  const { data: projects } = useProjects();
  const { data: employees } = useEmployees();
  const navigate = useNavigate();
  
  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const primaryRole = roles[0] || "employee";
  
  const isAdmin = hasAnyRole(["super_admin", "admin"]);
  const isManager = hasAnyRole(["super_admin", "admin", "manager"]);
  
  // Calculate real stats
  const activeProjects = projects?.filter(p => p.status === "in_progress").length || 0;
  const totalEmployees = employees?.length || 0;

  // Role-specific quick actions
  const getQuickActions = () => {
    if (isAdmin) {
      return [
        { label: "Add Employee", icon: Users, onClick: () => navigate("/hr") },
        { label: "Create Project", icon: FolderKanban, onClick: () => navigate("/projects") },
        { label: "New Invoice", icon: DollarSign, onClick: () => navigate("/finance") },
        { label: "View Reports", icon: TrendingUp, onClick: () => navigate("/reports") },
      ];
    }
    if (isManager) {
      return [
        { label: "Manage Team", icon: Users, onClick: () => navigate("/hr") },
        { label: "View Projects", icon: FolderKanban, onClick: () => navigate("/projects") },
        { label: "Track Sales", icon: TrendingUp, onClick: () => navigate("/sales") },
        { label: "Check Inventory", icon: Package, onClick: () => navigate("/inventory") },
      ];
    }
    // Employee
    return [
      { label: "My Tasks", icon: CheckCircle, onClick: () => navigate("/projects") },
      { label: "View Projects", icon: FolderKanban, onClick: () => navigate("/projects") },
      { label: "Submit Request", icon: AlertTriangle, onClick: () => {} },
      { label: "Clock In/Out", icon: Clock, onClick: () => {} },
    ];
  };

  const quickActions = getQuickActions();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="animate-fade-in">
        <h1 className="module-header">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, <span className="font-medium text-foreground">{displayName}</span>! 
          {isAdmin && " You have full administrative access."}
          {!isAdmin && isManager && " You can manage your team and projects."}
          {!isAdmin && !isManager && " Here's your personal overview."}
        </p>
      </div>

      {/* Stats grid - different for each role */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {isAdmin && (
          <>
            <StatCard
              title="Total Employees"
              value={totalEmployees.toString()}
              change="+12 this month"
              changeType="positive"
              icon={Users}
              iconColor="from-primary to-blue-400"
              delay={0}
            />
            <StatCard
              title="Active Projects"
              value={activeProjects.toString()}
              change="8 due this week"
              changeType="neutral"
              icon={FolderKanban}
              iconColor="from-purple-500 to-pink-500"
              delay={50}
            />
            <StatCard
              title="Revenue"
              value="$584K"
              change="+23% vs last month"
              changeType="positive"
              icon={DollarSign}
              iconColor="from-success to-emerald-400"
              delay={100}
            />
            <StatCard
              title="Sales Pipeline"
              value="$1.2M"
              change="42 active deals"
              changeType="positive"
              icon={TrendingUp}
              iconColor="from-accent to-cyan-400"
              delay={150}
            />
            <StatCard
              title="Inventory Items"
              value="1,847"
              change="23 low stock alerts"
              changeType="negative"
              icon={Package}
              iconColor="from-warning to-amber-400"
              delay={200}
            />
            <StatCard
              title="Pending Tasks"
              value="156"
              change="12 overdue"
              changeType="negative"
              icon={Clock}
              iconColor="from-destructive to-rose-400"
              delay={250}
            />
          </>
        )}
        
        {!isAdmin && isManager && (
          <>
            <StatCard
              title="Team Members"
              value={totalEmployees.toString()}
              change="All active"
              changeType="positive"
              icon={Users}
              iconColor="from-primary to-blue-400"
              delay={0}
            />
            <StatCard
              title="Active Projects"
              value={activeProjects.toString()}
              change="3 due this week"
              changeType="neutral"
              icon={FolderKanban}
              iconColor="from-purple-500 to-pink-500"
              delay={50}
            />
            <StatCard
              title="Team Tasks"
              value="45"
              change="8 completed today"
              changeType="positive"
              icon={CheckCircle}
              iconColor="from-success to-emerald-400"
              delay={100}
            />
            <StatCard
              title="Pending Reviews"
              value="6"
              change="2 overdue"
              changeType="negative"
              icon={Clock}
              iconColor="from-warning to-amber-400"
              delay={150}
            />
          </>
        )}
        
        {!isAdmin && !isManager && (
          <>
            <StatCard
              title="My Projects"
              value={activeProjects.toString()}
              change="2 in progress"
              changeType="neutral"
              icon={FolderKanban}
              iconColor="from-purple-500 to-pink-500"
              delay={0}
            />
            <StatCard
              title="My Tasks"
              value="12"
              change="3 due today"
              changeType="neutral"
              icon={CheckCircle}
              iconColor="from-success to-emerald-400"
              delay={50}
            />
            <StatCard
              title="Hours This Week"
              value="32"
              change="On track"
              changeType="positive"
              icon={Clock}
              iconColor="from-primary to-blue-400"
              delay={100}
            />
            <StatCard
              title="Pending Requests"
              value="1"
              change="Awaiting approval"
              changeType="neutral"
              icon={AlertTriangle}
              iconColor="from-warning to-amber-400"
              delay={150}
            />
          </>
        )}
      </div>

      {/* Charts and activity - only for managers and admins */}
      {isManager && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SalesChart />
          </div>
          <div>
            <RecentActivity />
          </div>
        </div>
      )}

      {/* Tasks overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TasksOverview />
        <div className="rounded-xl border border-border bg-card p-6 shadow-md animate-slide-up" style={{ animationDelay: "400ms" }}>
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <button
                key={action.label}
                onClick={action.onClick}
                className="flex items-center gap-3 p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted hover:border-primary/30 transition-all group animate-fade-in"
                style={{ animationDelay: `${(index + 5) * 100}ms` }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                  <action.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-foreground">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Employee-specific section */}
      {!isManager && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-md animate-slide-up" style={{ animationDelay: "500ms" }}>
          <h3 className="text-lg font-semibold text-foreground mb-4">My Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <CheckCircle className="h-5 w-5 text-success" />
              <div>
                <p className="text-sm font-medium text-foreground">Task completed: Update documentation</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Clocked in at 9:00 AM</p>
                <p className="text-xs text-muted-foreground">Today</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <FolderKanban className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-medium text-foreground">Assigned to: Website Redesign project</p>
                <p className="text-xs text-muted-foreground">Yesterday</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}