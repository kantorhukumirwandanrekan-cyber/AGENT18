import { ReactNode } from "react";
import BackgroundMusic from "@/components/BackgroundMusic";

interface PublicLayoutProps {
  currentTab: string;
  setTab: (tab: string) => void;
  children: ReactNode;
}

const navItems = [
  { path: "/", label: "Beranda" },
  { path: "/daftar", label: "Pendaftaran Peserta", blink: true },
  { path: "/pengumuman", label: "Pengumuman" },
  { path: "/agenda", label: "Agenda" },
  { path: "/tata-tertib", label: "Tata Tertib" },
  { path: "/dokumen", label: "Dokumen" },
  { path: "/lpj", label: "LPJ" },
  { path: "/kuorum", label: "Kuorum", live: true },
  { path: "/hasil", label: "Hasil Pemilihan", live: true },
];

export default function PublicLayout({ currentTab, setTab, children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
      <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between py-3 gap-2">

            {/* Brand */}
            <div
              className="flex items-center gap-3 cursor-pointer shrink-0"
              onClick={() => setTab('/')}
            >
              <img
                src="/logo-peradi-icon.png"
                alt="PERADI SAI"
                className="h-9 w-9 object-contain"
              />
              <div className="leading-snug">
                <p className="text-sm font-bold text-accent tracking-wide">DPC PERADI SAI Medan</p>
                <p className="text-[10px] font-medium opacity-60 tracking-widest uppercase">Sistem eMuscab 2026</p>
              </div>
            </div>

            {/* Nav — all items same size, one row */}
            <nav className="flex flex-wrap justify-center gap-1">
              {navItems.map((item) => {
                const isActive = currentTab === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => setTab(item.path)}
                    className={`
                      whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-all duration-200
                      ${isActive
                        ? "bg-accent text-primary border-accent shadow-sm"
                        : "bg-white/10 text-primary-foreground border-white/20 hover:bg-white/20 hover:border-white/40"
                      }
                      ${item.blink && !isActive ? "nav-blink" : ""}
                    `}
                  >
                    {item.live && (
                      <span className="live-badge">LIVE</span>
                    )}
                    {item.label}
                  </button>
                );
              })}
            </nav>

          </div>
        </div>
      </header>

      {/* Tagline banner */}
      <div className="bg-primary py-3 px-4 text-center border-b-2 border-accent/30">
        <div className="flex items-center justify-center gap-4 max-w-3xl mx-auto">
          <span className="hidden sm:block h-px flex-1 bg-accent/25" />
          <p className="font-serif italic text-accent/85 text-sm leading-relaxed">
            Menyelenggarakan Musyawarah Cabang II Tahun 2026 yang bermartabat, profesional,
            dan berintegritas untuk kemajuan organisasi advokat di Kota Medan
          </p>
          <span className="hidden sm:block h-px flex-1 bg-accent/25" />
        </div>
      </div>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="bg-primary text-primary-foreground pt-10 pb-6 border-t-4 border-accent">
        <div className="container mx-auto px-4 text-center">

          {/* Org identity block */}
          <div className="flex flex-col items-center gap-3 mb-6">
            <div className="flex items-center gap-4">
              <img
                src="/logo-peradi-icon.png"
                alt="PERADI SAI"
                className="h-14 w-14 object-contain"
              />
              <div className="text-left leading-tight">
                <p className="text-accent font-black text-xl tracking-widest uppercase">PERADI SAI</p>
                <p className="text-white/90 font-bold text-base tracking-wide">Suara Advokat Indonesia</p>
                <p className="text-white/45 text-[11px] tracking-widest uppercase mt-0.5">Indonesian Advocates Alliance</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="h-px w-16 bg-accent/40" />
              <p className="text-accent/80 text-xs font-semibold tracking-[0.2em] uppercase">DPC Medan</p>
              <span className="h-px w-16 bg-accent/40" />
            </div>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-5">
            <p className="font-bold text-accent text-base tracking-wide">Sistem eMuscab 2026</p>
            <p className="text-sm opacity-75">
              Dikembangkan oleh <strong className="text-white">Irwan, S.H.</strong> berkolaborasi dengan{" "}
              <strong className="text-white">Replit</strong> © 2026
            </p>
            <p className="text-sm opacity-50">Hak Cipta dan Hak Kekayaan Intelektual dilindungi Undang-Undang</p>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10">
            <button
              onClick={() => window.location.href = '/admin'}
              className="px-4 py-1.5 rounded border border-accent/50 text-accent text-xs hover:bg-accent hover:text-primary transition-all"
            >
              Login Admin
            </button>
          </div>
        </div>
      </footer>

      <BackgroundMusic />
    </div>
  );
}
