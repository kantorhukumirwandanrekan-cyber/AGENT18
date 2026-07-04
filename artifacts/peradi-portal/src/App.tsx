import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUrlTab } from "./hooks/use-url-tab";

// Pages
import Home from "./pages/public/Home";
import Daftar from "./pages/public/Daftar";
import Pengumuman from "./pages/public/Pengumuman";
import Agenda from "./pages/public/Agenda";
import TataTertib from "./pages/public/TataTertib";
import Dokumen from "./pages/public/Dokumen";
import Lpj from "./pages/public/Lpj";
import Kuorum from "./pages/public/Kuorum";
import Hasil from "./pages/public/Hasil";
import PublicLayout from "./components/layout/PublicLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppContent() {
  const { currentTab, setTab } = useUrlTab('/');

  const renderTab = () => {
    switch (currentTab) {
      case '/': return <Home setTab={setTab} />;
      case '/daftar': return <Daftar setTab={setTab} />;
      case '/pengumuman': return <Pengumuman setTab={setTab} />;
      case '/agenda': return <Agenda setTab={setTab} />;
      case '/tata-tertib': return <TataTertib setTab={setTab} />;
      case '/dokumen': return <Dokumen setTab={setTab} />;
      case '/lpj': return <Lpj setTab={setTab} />;
      case '/kuorum': return <Kuorum setTab={setTab} />;
      case '/hasil': return <Hasil setTab={setTab} />;
      default: return <Home setTab={setTab} />;
    }
  };

  return (
    <PublicLayout currentTab={currentTab} setTab={setTab}>
      {renderTab()}
    </PublicLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
