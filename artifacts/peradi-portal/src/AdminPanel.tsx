import { Switch, Route, Router } from "wouter";
import AdminLayout from "./components/layout/AdminLayout";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import PesertaList from "./pages/admin/PesertaList";
import PesertaDetail from "./pages/admin/PesertaDetail";
import AdminUsers from "./pages/admin/AdminUsers";
import CheckIn from "./pages/admin/CheckIn";
import Suara from "./pages/admin/Suara";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function AdminPanel() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AdminLayout>
          <Switch>
            <Route path="/admin/login" component={Login} />
            <Route path="/admin" component={Dashboard} />
            <Route path="/admin/peserta" component={PesertaList} />
            <Route path="/admin/peserta/:id" component={PesertaDetail} />
            <Route path="/admin/users" component={AdminUsers} />
            <Route path="/admin/checkin" component={CheckIn} />
            <Route path="/admin/suara" component={Suara} />
            <Route>
              <div className="p-8 text-center">404 - Halaman Admin Tidak Ditemukan</div>
            </Route>
          </Switch>
        </AdminLayout>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}
