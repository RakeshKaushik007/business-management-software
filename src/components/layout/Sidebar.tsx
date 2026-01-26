import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  TrendingUp,
  Calculator,
  Package,
  Settings2,
  BarChart3,
  Shield,
  ChevronLeft,
  ChevronRight,
  Building2,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import { ThemeToggle } from "./ThemeToggle";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "HR Management", href: "/hr", icon: Users, roles: ["super_admin", "admin", "manager"] as AppRole[] },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Sales & CRM", href: "/sales", icon: TrendingUp, roles: ["super_admin", "admin", "manager"] as AppRole[] },
  { name: "Finance", href: "/finance", icon: Calculator, roles: ["super_admin", "admin"] as AppRole[] },
  { name: "Inventory", href: "/inventory", icon: Package, roles: ["super_admin", "admin", "manager"] as AppRole[] },
  { name: "Operations", href: "/operations", icon: Settings2, roles: ["super_admin", "admin", "manager"] as AppRole[] },
  { name: "Reports", href: "/reports", icon: BarChart3, roles: ["super_admin", "admin", "manager"] as AppRole[] },
  { name: "Admin", href: "/admin", icon: Shield, roles: ["super_admin", "admin"] as AppRole[] },
];

const roleColors: Record<AppRole, string> = {
  super_admin: "bg-destructive text-destructive-foreground",
  admin: "bg-primary text-primary-foreground",
  manager: "bg-accent text-accent-foreground",
  employee: "bg-muted text-muted-foreground",
};

const roleLabels: Record<AppRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
};

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, roles, signOut, hasAnyRole } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const primaryRole = roles[0] || "employee";

  const filteredNavigation = navigation.filter((item) => {
    if (!item.roles) return true;
    return hasAnyRole(item.roles);
  });

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar transition-all duration-300 flex flex-col",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <img 
            src="/ras-logo.jpeg" 
            alt="RaS Techno Logo" 
            className="h-10 w-10 rounded-xl object-cover shadow-glow"
          />
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-lg font-bold text-sidebar-foreground">RaS Techno</h1>
              <p className="text-xs text-sidebar-foreground/60">Business Management</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {filteredNavigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                "nav-item",
                isActive && "active"
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && (
                <span className="animate-fade-in truncate">{item.name}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Theme Toggle and User section */}
      <div className="border-t border-sidebar-border p-4 space-y-3">
        {/* Theme Toggle */}
        <div className={cn("flex", collapsed ? "justify-center" : "justify-end")}>
          <ThemeToggle />
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center gap-3 hover:bg-sidebar-accent rounded-lg p-2 transition-colors">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0">
                {initials}
              </div>
              {!collapsed && (
                <div className="animate-fade-in min-w-0 text-left flex-1">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {displayName}
                  </p>
                  <Badge className={cn("text-[10px] px-1.5 py-0", roleColors[primaryRole])}>
                    {roleLabels[primaryRole]}
                  </Badge>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
