import { useState } from "react";
import { Plus, Search, Filter, Phone, Mail, Building2, DollarSign, TrendingUp, Users, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const leads = [
  {
    id: 1,
    company: "TechCorp Solutions",
    contact: "David Miller",
    email: "david@techcorp.com",
    phone: "+1 555 123 4567",
    value: 85000,
    stage: "proposal",
    probability: 75,
    lastContact: "2 days ago",
  },
  {
    id: 2,
    company: "Global Industries",
    contact: "Jennifer Lee",
    email: "j.lee@globalind.com",
    phone: "+1 555 234 5678",
    value: 120000,
    stage: "negotiation",
    probability: 60,
    lastContact: "1 day ago",
  },
  {
    id: 3,
    company: "StartUp Hub",
    contact: "Alex Thompson",
    email: "alex@startuphub.io",
    phone: "+1 555 345 6789",
    value: 45000,
    stage: "qualified",
    probability: 40,
    lastContact: "5 days ago",
  },
  {
    id: 4,
    company: "Enterprise Plus",
    contact: "Maria Garcia",
    email: "m.garcia@entplus.com",
    phone: "+1 555 456 7890",
    value: 200000,
    stage: "closed-won",
    probability: 100,
    lastContact: "Today",
  },
  {
    id: 5,
    company: "Digital First",
    contact: "Ryan Cooper",
    email: "ryan@digitalfirst.com",
    phone: "+1 555 567 8901",
    value: 65000,
    stage: "discovery",
    probability: 25,
    lastContact: "1 week ago",
  },
];

const salesData = [
  { month: "Jan", sales: 42000 },
  { month: "Feb", sales: 38000 },
  { month: "Mar", sales: 55000 },
  { month: "Apr", sales: 48000 },
  { month: "May", sales: 62000 },
  { month: "Jun", sales: 71000 },
];

const pipelineData = [
  { name: "Discovery", value: 245000, color: "hsl(215, 16%, 47%)" },
  { name: "Qualified", value: 180000, color: "hsl(199, 89%, 48%)" },
  { name: "Proposal", value: 320000, color: "hsl(217, 91%, 60%)" },
  { name: "Negotiation", value: 280000, color: "hsl(172, 66%, 50%)" },
  { name: "Closed Won", value: 420000, color: "hsl(142, 76%, 36%)" },
];

const stageConfig = {
  discovery: { label: "Discovery", color: "text-muted-foreground bg-muted" },
  qualified: { label: "Qualified", color: "info" },
  proposal: { label: "Proposal", color: "text-primary bg-primary/10" },
  negotiation: { label: "Negotiation", color: "warning" },
  "closed-won": { label: "Closed Won", color: "success" },
  "closed-lost": { label: "Closed Lost", color: "destructive" },
};

export default function Sales() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLeads = leads.filter(
    (lead) =>
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.contact.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="module-header">Sales & CRM</h1>
          <p className="text-muted-foreground mt-1">
            Manage leads, track deals, and close more sales
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium shadow-glow hover:shadow-glow-lg transition-all hover:-translate-y-0.5">
          <Plus className="h-4 w-4" />
          Add Lead
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "Pipeline Value", value: "$1.45M", icon: DollarSign, change: "+12%", color: "from-success to-emerald-400" },
          { label: "Monthly Revenue", value: "$316K", icon: TrendingUp, change: "+8%", color: "from-primary to-blue-400" },
          { label: "Active Deals", value: "42", icon: Target, change: "+5", color: "from-accent to-cyan-400" },
          { label: "New Leads", value: "128", icon: Users, change: "+23", color: "from-purple-500 to-pink-500" },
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
                <p className="text-sm text-success mt-1">{stat.change}</p>
              </div>
              <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br", stat.color)}>
                <stat.icon className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
        {/* Sales trend */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Monthly Sales</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 16%, 47%)", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(215, 16%, 47%)", fontSize: 12 }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(214, 32%, 91%)",
                    borderRadius: "0.75rem",
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Sales"]}
                />
                <Bar dataKey="sales" fill="hsl(217, 91%, 60%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Pipeline by Stage</h3>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pipelineData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(214, 32%, 91%)",
                    borderRadius: "0.75rem",
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {pipelineData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Leads table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden animate-slide-up" style={{ animationDelay: "300ms" }}>
        <div className="p-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-foreground">Active Leads</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-10 pr-4 rounded-lg border border-border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-48"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background text-sm font-medium hover:bg-muted transition-all">
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact</th>
                <th>Value</th>
                <th>Stage</th>
                <th>Probability</th>
                <th>Last Contact</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead, index) => {
                const stageInfo = stageConfig[lead.stage as keyof typeof stageConfig];
                return (
                  <tr
                    key={lead.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${(index + 1) * 50}ms` }}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <span className="font-medium text-foreground">{lead.company}</span>
                      </div>
                    </td>
                    <td>
                      <div>
                        <p className="font-medium text-foreground">{lead.contact}</p>
                        <p className="text-xs text-muted-foreground">{lead.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className="font-semibold text-foreground">
                        ${lead.value.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className={cn("status-badge", stageInfo.color)}>
                        {stageInfo.label}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                            style={{ width: `${lead.probability}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">{lead.probability}%</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-muted-foreground">{lead.lastContact}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
