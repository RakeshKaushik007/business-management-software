import { useState } from "react";
import { Plus, Search, Filter, MoreVertical, Mail, Phone, MapPin, Clock, Star, Edit, Trash2, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEmployees, useDeleteEmployee, Employee } from "@/hooks/useEmployees";
import { useAttendance } from "@/hooks/useAttendance";
import { usePerformanceReviews } from "@/hooks/usePerformanceReviews";
import { EmployeeFormDialog } from "@/components/hr/EmployeeFormDialog";
import { AttendanceDialog } from "@/components/hr/AttendanceDialog";
import { PerformanceReviewDialog } from "@/components/hr/PerformanceReviewDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";

const tabs = ["Employees", "Attendance", "Performance Reviews"];
const statusTabs = ["All", "Active", "On Leave", "Inactive"];

export default function HRManagement() {
  const [activeTab, setActiveTab] = useState("Employees");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmployeeDialog, setShowEmployeeDialog] = useState(false);
  const [showAttendanceDialog, setShowAttendanceDialog] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);

  const { hasAnyRole } = useAuth();
  const canManage = hasAnyRole(["super_admin", "admin"]);

  const { data: employees, isLoading: loadingEmployees } = useEmployees();
  const { data: attendance, isLoading: loadingAttendance } = useAttendance();
  const { data: reviews, isLoading: loadingReviews } = usePerformanceReviews();
  const deleteEmployee = useDeleteEmployee();

  const filteredEmployees = employees?.filter((emp) => {
    const matchesSearch =
      emp.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === "All") return matchesSearch;
    if (statusFilter === "Active") return matchesSearch && emp.status === "active";
    if (statusFilter === "On Leave") return matchesSearch && emp.status === "on_leave";
    if (statusFilter === "Inactive") return matchesSearch && (emp.status === "inactive" || emp.status === "terminated");
    return matchesSearch;
  });

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEmployeeDialog(true);
  };

  const handleDeleteEmployee = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (employeeToDelete) {
      await deleteEmployee.mutateAsync(employeeToDelete.id);
      setDeleteDialogOpen(false);
      setEmployeeToDelete(null);
    }
  };

  const handleAttendance = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowAttendanceDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="module-header">HR Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage employees, attendance, and performance reviews
          </p>
        </div>
        {canManage && (
          <Button
            onClick={() => {
              setSelectedEmployee(null);
              if (activeTab === "Performance Reviews") {
                setShowReviewDialog(true);
              } else {
                setShowEmployeeDialog(true);
              }
            }}
            className="shadow-glow hover:shadow-glow-lg transition-all hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4 mr-2" />
            {activeTab === "Performance Reviews" ? "New Review" : "Add Employee"}
          </Button>
        )}
      </div>

      {/* Main Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border w-fit animate-slide-up" style={{ animationDelay: "100ms" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === tab
                ? "bg-card text-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content based on active tab */}
      {activeTab === "Employees" && (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up" style={{ animationDelay: "150ms" }}>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 border border-border">
              {statusTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    statusFilter === tab
                      ? "bg-card text-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 pl-10 pr-4 rounded-xl border border-border bg-card text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-64"
              />
            </div>
          </div>

          {/* Employee grid */}
          {loadingEmployees ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
              {filteredEmployees?.map((employee, index) => (
                <div
                  key={employee.id}
                  className="rounded-xl border border-border bg-card p-5 hover:shadow-lg hover:border-primary/30 transition-all group animate-fade-in"
                  style={{ animationDelay: `${(index + 1) * 50}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold text-lg">
                        {employee.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{employee.full_name}</h3>
                        <p className="text-sm text-muted-foreground">{employee.position}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1.5 rounded-lg hover:bg-muted transition-colors opacity-0 group-hover:opacity-100">
                          <MoreVertical className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover">
                        <DropdownMenuItem onClick={() => handleAttendance(employee)}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Mark Attendance
                        </DropdownMenuItem>
                        {canManage && (
                          <>
                            <DropdownMenuItem onClick={() => handleEditEmployee(employee)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteEmployee(employee)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{employee.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{employee.phone || "No phone"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{employee.address || employee.department}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="text-xs text-muted-foreground">
                      ID: {employee.employee_id}
                    </span>
                    <span
                      className={cn(
                        "status-badge",
                        employee.status === "active" && "success",
                        employee.status === "on_leave" && "warning",
                        (employee.status === "inactive" || employee.status === "terminated") && "destructive"
                      )}
                    >
                      {employee.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === "Attendance" && (
        <div className="space-y-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
          {loadingAttendance ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Employee</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Check In</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Check Out</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance?.map((record) => (
                    <tr key={record.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-medium">
                            {record.employee?.full_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{record.employee?.full_name || "Unknown"}</p>
                            <p className="text-xs text-muted-foreground">{record.employee?.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-foreground">
                        {format(new Date(record.check_in), "MMM d, yyyy")}
                      </td>
                      <td className="p-4 text-sm text-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-success" />
                          {format(new Date(record.check_in), "h:mm a")}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-foreground">
                        {record.check_out ? (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-destructive" />
                            {format(new Date(record.check_out), "h:mm a")}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={cn(
                          "status-badge",
                          record.status === "present" && "success",
                          record.status === "late" && "warning",
                          record.status === "absent" && "destructive"
                        )}>
                          {record.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {record.check_in_location ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {(record.check_in_location as any).address || "Location captured"}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attendance?.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  No attendance records found
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "Performance Reviews" && (
        <div className="space-y-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews?.map((review, index) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-border bg-card p-5 hover:shadow-lg transition-all animate-fade-in"
                  style={{ animationDelay: `${(index + 1) * 50}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground">{review.employee?.full_name}</h3>
                      <p className="text-sm text-muted-foreground">{review.employee?.position} - {review.employee?.department}</p>
                    </div>
                    <span className={cn(
                      "status-badge",
                      review.status === "approved" && "success",
                      review.status === "submitted" && "info",
                      review.status === "draft" && "warning"
                    )}>
                      {review.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-5 w-5",
                          (review.rating || 0) >= star
                            ? "fill-warning text-warning"
                            : "text-muted-foreground"
                        )}
                      />
                    ))}
                    <span className="ml-2 text-sm text-muted-foreground">
                      {review.rating || 0}/5
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Period:</span>{" "}
                      {format(new Date(review.review_period_start), "MMM d, yyyy")} -{" "}
                      {format(new Date(review.review_period_end), "MMM d, yyyy")}
                    </p>
                    {review.reviewer && (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Reviewer:</span>{" "}
                        {review.reviewer.full_name}
                      </p>
                    )}
                  </div>

                  {review.comments && (
                    <p className="mt-4 text-sm text-muted-foreground line-clamp-2">
                      {review.comments}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          {reviews?.length === 0 && (
            <div className="p-8 text-center text-muted-foreground rounded-xl border border-border bg-card">
              No performance reviews found
            </div>
          )}
        </div>
      )}

      {/* Dialogs */}
      <EmployeeFormDialog
        open={showEmployeeDialog}
        onOpenChange={setShowEmployeeDialog}
        employee={selectedEmployee}
      />

      {selectedEmployee && (
        <AttendanceDialog
          open={showAttendanceDialog}
          onOpenChange={setShowAttendanceDialog}
          employeeId={selectedEmployee.id}
          employeeName={selectedEmployee.full_name}
        />
      )}

      <PerformanceReviewDialog
        open={showReviewDialog}
        onOpenChange={setShowReviewDialog}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {employeeToDelete?.full_name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
