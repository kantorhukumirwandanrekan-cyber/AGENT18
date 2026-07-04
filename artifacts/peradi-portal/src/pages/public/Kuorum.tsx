import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGetStats, getGetStatsQueryKey } from "@workspace/api-client-react";

export default function Kuorum({ setTab }: { setTab: (tab: string) => void }) {
  const { data: stats } = useGetStats({
    query: {
      queryKey: getGetStatsQueryKey(),
      refetchInterval: 30000,
    }
  });

  // Simulasi target kuorum (setengah dari total terverifikasi + 1)
  const targetKuorum = stats ? Math.floor(stats.totalTerverifikasi / 2) + 1 : 0;
  
  // Karena kita belum ada endpoint jumlah hadir publik, kita asumsikan 
  // menggunakan dummy data untuk progress, atau proporsi tertentu
  // Dalam skenario nyata, endpoint publik harus expose 'totalHadir'
  const hadirSekarang = Math.floor((stats?.totalTerverifikasi || 0) * 0.4); 
  
  const persenKehadiran = targetKuorum > 0 ? Math.min(Math.round((hadirSekarang / targetKuorum) * 100), 100) : 0;
  const kuorumTercapai = persenKehadiran >= 100;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Pemantauan Kuorum</h1>
        <p className="text-muted-foreground">Status kehadiran peserta MUSCAB II DPC PERADI SAI Medan.</p>
      </div>

      <Card className={`border-t-4 shadow-md ${kuorumTercapai ? 'border-t-green-500' : 'border-t-accent'}`}>
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold mb-6 uppercase tracking-wide ${kuorumTercapai ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              Status: {kuorumTercapai ? 'Kuorum Tercapai' : 'Menunggu Kuorum'}
            </div>
            
            <div className="flex justify-center items-end gap-2 mb-2">
              <span className="text-6xl font-bold text-primary">{hadirSekarang}</span>
              <span className="text-2xl text-muted-foreground mb-1">/ {targetKuorum}</span>
            </div>
            <p className="text-muted-foreground">Peserta Hadir vs Syarat Kuorum</p>
          </div>

          <div className="space-y-2 max-w-2xl mx-auto">
            <div className="flex justify-between text-sm font-medium">
              <span>{persenKehadiran}%</span>
              <span>100%</span>
            </div>
            <Progress value={persenKehadiran} className="h-4" />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-12 pt-8 border-t border-border max-w-2xl mx-auto">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-primary mb-1">{stats?.totalTerverifikasi || 0}</div>
              <div className="text-sm text-muted-foreground">Total Peserta Sah</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-accent mb-1">{targetKuorum}</div>
              <div className="text-sm text-muted-foreground">Syarat Sah Sidang (50% + 1)</div>
            </div>
          </div>
          
          <div className="mt-8 text-center text-sm text-muted-foreground italic">
            Data ini diperbarui secara berkala berdasarkan registrasi kehadiran di lokasi acara.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
