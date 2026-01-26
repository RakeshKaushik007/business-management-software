import { useState } from "react";
import { Shield, Users, Settings, Key, Bell, Database, Lock, Mail, MoreVertical, Loader2, UserPlus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UserWithRole {
  user_id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  created_at: string;
  last_sign_in_at: string | null;
}

const roleColors: Record<AppRole, string> = {
  super_admin: "from-destructive to-rose-400",
  admin: "from-warning to-amber-400",
  manager: "from-primary to-blue-400",
  employee: "from-muted-foreground to-slate-400",
};

const roleLabels: Record<AppRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
};

const settings = [
  { icon: Bell, label: "Notifications", description: "Configure email and push notifications" },
  { icon: Lock, label: "Security", description: "Password policies and 2FA settings" },
  { icon: Database, label: "Backup", description: "Database backup and restore options" },
  { icon: Mail, label: "Email", description: "SMTP and email template settings" },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState("users");
  const queryClient = useQueryClient();
  const { hasRole } = useAuth();
  const isSuperAdmin = hasRole("super_admin");

  // Fetch users with their roles
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: userRoles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role, created_at");

      if (rolesError) throw rolesError;

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name");

      if (profilesError) throw profilesError;

      // Get auth users info via edge function or profiles
      const usersWithRoles: UserWithRole[] = userRoles.map((ur) => {
        const profile = profiles.find((p) => p.user_id === ur.user_id);
        return {
          user_id: ur.user_id,
          email: "", // Will be populated from profile or auth
          full_name: profile?.full_name || null,
          role: ur.role as AppRole,
          created_at: ur.created_at,
          last_sign_in_at: null,
        };
      });

      return usersWithRoles;
    },
  });

  // Get role counts
  const roleCounts = users?.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {} as Record<AppRole, number>) || {} as Record<AppRole, number>;

  const roles = [
    { name: "Super Admin", key: "super_admin" as AppRole, users: roleCounts["super_admin"] || 0, permissions: "Full Access", color: "from-destructive to-rose-400" },
    { name: "Admin", key: "admin" as AppRole, users: roleCounts["admin"] || 0, permissions: "Manage departments", color: "from-warning to-amber-400" },
    { name: "Manager", key: "manager" as AppRole, users: roleCounts["manager"] || 0, permissions: "Team management", color: "from-primary to-blue-400" },
    { name: "Employee", key: "employee" as AppRole, users: roleCounts["employee"] || 0, permissions: "Basic access", color: "from-muted-foreground to-slate-400" },
  ];

  // Update user role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: AppRole }) => {
      const { error } = await supabase
        .from("user_roles")
        .update({ role: newRole })
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User role updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update role: " + error.message);
    },
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="animate-fade-in">
        <h1 className="module-header">Administration</h1>
        <p className="text-muted-foreground mt-1">
          Manage users, roles, and system settings
          {!isSuperAdmin && <span className="text-warning ml-2">(Limited access - Admin only)</span>}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border w-fit animate-slide-up" style={{ animationDelay: "100ms" }}>
        {["users", "roles", "settings"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-medium capitalize transition-all",
              activeTab === tab
                ? "bg-card text-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {activeTab === "users" && (
        <div className="rounded-xl border border-border bg-card overflow-hidden animate-slide-up" style={{ animationDelay: "200ms" }}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">User Management</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {users?.length || 0} users total
              </span>
            </div>
          </div>
          
          {usersLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Joined</th>
                    {isSuperAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {users?.map((user, index) => (
                    <tr
                      key={user.user_id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${(index + 1) * 50}ms` }}
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "h-10 w-10 rounded-full bg-gradient-to-br flex items-center justify-center text-primary-foreground font-medium",
                            roleColors[user.role]
                          )}>
                            {(user.full_name || "U").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{user.full_name || "Unknown User"}</p>
                            <p className="text-sm text-muted-foreground">{user.user_id.slice(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        {isSuperAdmin ? (
                          <Select
                            value={user.role}
                            onValueChange={(value) => updateRoleMutation.mutate({ userId: user.user_id, newRole: value as AppRole })}
                          >
                            <SelectTrigger className="w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="super_admin">Super Admin</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="manager">Manager</SelectItem>
                              <SelectItem value="employee">Employee</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span
                            className={cn(
                              "status-badge",
                              user.role === "super_admin" && "destructive",
                              user.role === "admin" && "warning",
                              user.role === "manager" && "info",
                              user.role === "employee" && "text-muted-foreground bg-muted"
                            )}
                          >
                            {roleLabels[user.role]}
                          </span>
                        )}
                      </td>
                      <td className="text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      {isSuperAdmin && (
                        <td>
                          <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                            <MoreVertical className="h-4 w-4 text-muted-foreground" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Roles tab */}
      {activeTab === "roles" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
          {roles.map((role, index) => (
            <div
              key={role.name}
              className="rounded-xl border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all animate-fade-in"
              style={{ animationDelay: `${(index + 1) * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br", role.color)}>
                  <Shield className="h-6 w-6 text-primary-foreground" />
                </div>
                {isSuperAdmin && (
                  <button className="px-3 py-1.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                    Edit
                  </button>
                )}
              </div>
              <h4 className="font-semibold text-foreground">{role.name}</h4>
              <p className="text-sm text-muted-foreground mt-1">{role.permissions}</p>
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{role.users} users</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Settings tab */}
      {activeTab === "settings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
          {settings.map((setting, index) => (
            <div
              key={setting.label}
              className={cn(
                "rounded-xl border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all group animate-fade-in",
                isSuperAdmin ? "cursor-pointer" : "opacity-60 cursor-not-allowed"
              )}
              style={{ animationDelay: `${(index + 1) * 50}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted group-hover:bg-primary/10 transition-colors">
                  <setting.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {setting.label}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">{setting.description}</p>
                  {!isSuperAdmin && (
                    <p className="text-xs text-warning mt-2">Super Admin access required</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}