import { BarChart3, Download, Calendar, FileText, TrendingUp, Users, DollarSign, Package } from "lucide-react";
import { cn } from "@/lib/utils";

const reports = [
  {
    id: 1,
    name: "Monthly Sales Report",
    category: "Sales",
    lastGenerated: "Jan 24, 2024",
    frequency: "Monthly",
    icon: TrendingUp,
    color: "from-primary to-blue-400",
  },
  {
    id: 2,
    name: "Employee Performance Review",
    category: "HR",
    lastGenerated: "Jan 20, 2024",
    frequency: "Quarterly",
    icon: Users,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 3,
    name: "Financial Statement",
    category: "Finance",
    lastGenerated: "Jan 15, 2024",
    frequency: "Monthly",
    icon: DollarSign,
    color: "from-success to-emerald-400",
  },
  {
    id: 4,
    name: "Inventory Status Report",
    category: "Inventory",
    lastGenerated: "Jan 24, 2024",
    frequency: "Weekly",
    icon: Package,
    color: "from-warning to-amber-400",
  },
  {
    id: 5,
    name: "Project Progress Summary",
    category: "Projects",
    lastGenerated: "Jan 22, 2024",
    frequency: "Weekly",
    icon: BarChart3,
    color: "from-info to-cyan-400",
  },
  {
    id: 6,
    name: "Expense Analysis",
    category: "Finance",
    lastGenerated: "Jan 18, 2024",
    frequency: "Monthly",
    icon: FileText,
    color: "from-destructive to-rose-400",
  },
];

const recentReports = [
  { name: "Q4 Financial Summary", date: "Jan 24, 2024", size: "2.4 MB" },
  { name: "Annual HR Review 2023", date: "Jan 22, 2024", size: "5.1 MB" },
  { name: "December Sales Report", date: "Jan 20, 2024", size: "1.8 MB" },
  { name: "Inventory Audit Report", date: "Jan 18, 2024", size: "3.2 MB" },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="animate-fade-in">
        <h1 className="module-header">Reports & Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Generate and view reports across all departments
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "Total Reports", value: "48" },
          { label: "Generated This Month", value: "12" },
          { label: "Scheduled Reports", value: "8" },
          { label: "Custom Reports", value: "15" },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-card p-4 animate-fade-in"
            style={{ animationDelay: `${(index + 1) * 50}ms` }}
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report templates */}
        <div className="lg:col-span-2 space-y-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
          <h3 className="text-lg font-semibold text-foreground">Report Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((report, index) => (
              <div
                key={report.id}
                className="rounded-xl border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all group animate-fade-in"
                style={{ animationDelay: `${(index + 1) * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br", report.color)}>
                    <report.icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    {report.frequency}
                  </span>
                </div>
                <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {report.name}
                </h4>
                <p className="text-sm text-muted-foreground mt-1">{report.category}</p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Last: {report.lastGenerated}
                  </span>
                  <button className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                    <Download className="h-4 w-4" />
                    Generate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent reports */}
        <div className="animate-slide-up" style={{ animationDelay: "300ms" }}>
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Reports</h3>
          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            {recentReports.map((report, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors animate-fade-in"
                style={{ animationDelay: `${(index + 1) * 50}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{report.name}</p>
                    <p className="text-xs text-muted-foreground">{report.date} • {report.size}</p>
                  </div>
                </div>
                <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <Download className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>

          {/* Schedule section */}
          <div className="rounded-xl border border-border bg-card p-4 mt-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground">Schedule Reports</h4>
                <p className="text-sm text-muted-foreground">Automate report generation</p>
              </div>
            </div>
            <button className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              Create Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
