import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useGetStats, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home({ setTab }: { setTab: (tab: string) => void }) {
  const { data: stats } = useGetStats({
    query: {
      queryKey: getGetStatsQueryKey(),
      refetchInterval: 30000, // poll every 30 seconds
    }
  });

  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0
  });

  useEffect(() => {
    const targetDate = new Date('2026-07-25T08:00:00+07:00').getTime();
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;
      
      if (distance < 0) {
        clearInterval(interval);
        return;
      }
      
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-block px-4 py-1 border border-accent text-accent rounded-full text-sm font-semibold mb-6 uppercase tracking-wider">
            Sistem Informasi Resmi
          </div>
          <h1 className="text-4xl md:text-6xl font-bold font-serif mb-6 leading-tight">
            Musyawarah Cabang II<br />
            <span className="text-accent">DPC PERADI SAI Medan</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
            Grand Inna Medan, 25 Juli 2026
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
            <Button size="lg" className="bg-accent text-primary hover:bg-accent/90 text-lg px-8" onClick={() => setTab('/daftar')}>
              Daftar Sekarang
            </Button>
            <Button size="lg" variant="outline" className="text-accent border-accent hover:bg-accent hover:text-primary text-lg px-8" onClick={() => setTab('/agenda')}>
              Lihat Agenda
            </Button>
          </div>
        </div>
      </section>

      {/* Countdown Section */}
      <section className="py-12 bg-white border-b border-border shadow-sm relative -mt-8 mx-4 md:mx-auto max-w-4xl rounded-xl z-20">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-primary uppercase tracking-wide">Menuju Hari H</h2>
        </div>
        <div className="flex justify-center gap-4 md:gap-8 px-4">
          {[
            { label: 'Hari', value: timeLeft.days },
            { label: 'Jam', value: timeLeft.hours },
            { label: 'Menit', value: timeLeft.minutes },
            { label: 'Detik', value: timeLeft.seconds }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-primary text-accent rounded-lg flex items-center justify-center text-2xl md:text-4xl font-bold font-mono shadow-md">
                {String(item.value).padStart(2, '0')}
              </div>
              <span className="mt-2 text-sm md:text-base font-medium text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-3">
            <h2 className="text-3xl font-bold font-serif text-primary">Statistik Pendaftaran</h2>
            <span className="live-dot-lg">● LIVE</span>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">Update langsung partisipasi anggota DPC PERADI SAI Medan untuk mensukseskan MUSCAB II.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="border-t-4 border-t-primary shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="text-5xl font-bold text-primary mb-2">
                {stats?.totalCalonPeserta || 0}
              </div>
              <div className="text-lg font-medium text-muted-foreground">Total Pendaftar</div>
            </CardContent>
          </Card>
          
          <Card className="border-t-4 border-t-accent shadow-md hover:shadow-lg transition-shadow bg-accent/5">
            <CardContent className="p-8 text-center">
              <div className="text-5xl font-bold text-accent mb-2">
                {stats?.totalTerverifikasi || 0}
              </div>
              <div className="text-lg font-medium text-muted-foreground">Peserta Terverifikasi</div>
            </CardContent>
          </Card>
          
          <Card className="border-t-4 border-t-muted shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-8 text-center">
              <div className="text-5xl font-bold text-muted-foreground mb-2">
                {stats?.totalMenunggu || 0}
              </div>
              <div className="text-lg font-medium text-muted-foreground">Menunggu Verifikasi</div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
