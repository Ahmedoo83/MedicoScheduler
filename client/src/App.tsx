import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Header } from "@/components/layout/Header";
import { LoginForm } from "@/components/auth/LoginForm";

// Pages
import Dashboard from "@/pages/Dashboard";
import UserManagement from "@/pages/UserManagement";
import ShiftTemplates from "@/pages/ShiftTemplates";
import Constraints from "@/pages/Constraints";
import Scheduling from "@/pages/Scheduling";
import Approvals from "@/pages/Approvals";
import Swaps from "@/pages/Swaps";
import Leave from "@/pages/Leave";
import FairnessDashboard from "@/pages/FairnessDashboard";
import Notifications from "@/pages/Notifications";
import AcademicActivities from "@/pages/AcademicActivities";
import AuditLogPage from "@/pages/AuditLog";
import NotFound from "@/pages/NotFound";

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-background">
            <div className="container mx-auto px-6 py-8 max-w-7xl">
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/schedule" component={Scheduling} />
                <Route path="/admin/users" component={UserManagement} />
                <Route path="/admin/shifts" component={ShiftTemplates} />
                <Route path="/admin/constraints" component={Constraints} />
                <Route path="/scheduling" component={Scheduling} />
                <Route path="/approvals" component={Approvals} />
                <Route path="/swaps" component={Swaps} />
                <Route path="/leave" component={Leave} />
                <Route path="/fairness" component={FairnessDashboard} />
                <Route path="/notifications" component={Notifications} />
                <Route path="/academic" component={AcademicActivities} />
                <Route path="/admin/audit" component={AuditLogPage} />
                <Route component={NotFound} />
              </Switch>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <ProtectedRoutes />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
