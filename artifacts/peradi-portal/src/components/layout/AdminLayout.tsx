import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAdminLogout, useGetAdminMe, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  ShieldAlert,
  LogOut,
  ChevronLeft,
  BarChart3
} from "lucide-react";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useGetAdminMe({
    query: {
      queryKey: getGetAdminMeQueryKey(),
      retry: false,
    }
  });

  const logoutMutation = useAdminLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.setQueryData(getGetAdminMeQueryKey(), null);
        setLocation("/admin/login");
        toast({ title: "Logout berhasil" });
      }
    });
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user && location !== "/admin/login") {
    setLocation("/admin/login");
    return null;
  }

  if (location === "/admin/login") {
    return <>{children}</>;
  }

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/peserta", label: "Data Peserta", icon: Users },
  ];

  if (user?.role === "full_access" || user?.role === "registrasi") {
    navItems.push({ path: "/admin/checkin", label: "Check-In Kehadiran", icon: UserCheck });
  }

  if (user?.role === "full_access") {
    navItems.push({ path: "/admin/suara", label: "Hasil Pemilihan", icon: BarChart3 });
    navItems.push({ path: "/admin/users", label: "Manajemen Admin", icon: ShieldAlert });
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-foreground font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground hidden md:flex flex-col shadow-xl z-20 sticky top-0 h-screen">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sidebar-primary text-sidebar-primary-foreground rounded-lg flex items-center justify-center font-bold text-xl">
              A
            </div>
            <div>
              <h2 className="font-bold text-lg font-serif">Panel Admin</h2>
              <p className="text-xs text-sidebar-primary">MUSCAB II PERADI SAI</p>
            </div>
          </div>
        </div>

        <div className="p-4 flex-1">
          <div className="mb-4 px-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Menu Utama
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path || (item.path !== "/admin" && location.startsWith(item.path));
              return (
                <Link key={item.path} href={item.path} className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}>
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center justify-between px-2 mb-4">
            <div>
              <div className="text-sm font-medium">{user?.username}</div>
              <div className="text-xs text-sidebar-primary capitalize">{user?.role.replace('_', ' ')}</div>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
          
          <Button 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground/70 hover:bg-sidebar-accent mt-2"
            onClick={() => window.location.href = '/'}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Ke Portal Publik
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="bg-white border-b h-16 flex items-center justify-between px-6 md:hidden">
          <h2 className="font-bold text-lg text-primary">Admin Panel</h2>
        </header>
        <div className="flex-1 overflow-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
