import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { MainLayout } from "@/components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import HRManagement from "./pages/HRManagement";
import Projects from "./pages/Projects";
import Sales from "./pages/Sales";
import Finance from "./pages/Finance";
import Inventory from "./pages/Inventory";
import Operations from "./pages/Operations";
import Reports from "./pages/Reports";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="bms-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* Protected routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<Dashboard />} />
                <Route path="/hr" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin", "manager"]}>
                    <HRManagement />
                  </ProtectedRoute>
                } />
                <Route path="/projects" element={<Projects />} />
                <Route path="/sales" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin", "manager"]}>
                    <Sales />
                  </ProtectedRoute>
                } />
                <Route path="/finance" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin"]}>
                    <Finance />
                  </ProtectedRoute>
                } />
                <Route path="/inventory" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin", "manager"]}>
                    <Inventory />
                  </ProtectedRoute>
                } />
                <Route path="/operations" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin", "manager"]}>
                    <Operations />
                  </ProtectedRoute>
                } />
                <Route path="/reports" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin", "manager"]}>
                    <Reports />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute requiredRoles={["super_admin", "admin"]}>
                    <Admin />
                  </ProtectedRoute>
                } />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
