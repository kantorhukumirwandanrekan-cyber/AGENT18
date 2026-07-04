import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, Clock, XCircle, CreditCard, Activity } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetAdminStats({
    query: {
      queryKey: getGetAdminStatsQueryKey(),
      refetchInterval: 30000,
    }
  });

  if (isLoading) {
    return <div>Loading dashboard...</div>;
  }

  const statCards = [
    {
      title: "Total Pendaftar",
      value: stats?.total || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100"
    },
    {
      title: "Terverifikasi",
      value: stats?.terverifikasi || 0,
      icon: UserCheck,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100"
    },
    {
      title: "Menunggu Verifikasi",
      value: stats?.menunggu || 0,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100"
    },
    {
      title: "Ditolak",
      value: stats?.ditolak || 0,
      icon: XCircle,
      color: "text-rose-600",
      bgColor: "bg-rose-100"
    },
    {
      title: "Sudah Check-In Hadir",
      value: stats?.hadir || 0,
      icon: Activity,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-serif text-primary">Dashboard Administrator</h1>
        <p className="text-muted-foreground mt-1">Ringkasan data registrasi MUSCAB II PERADI SAI Medan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="shadow-sm border-slate-200">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${card.bgColor} ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  <h3 className="text-2xl font-bold text-foreground">{card.value}</h3>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <Card className="shadow-sm border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg">Status Keanggotaan NIA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span>NIA Aktif</span>
                </div>
                <span className="font-bold">{stats?.statusNia?.aktif || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <span>NIA Tidak Aktif</span>
                </div>
                <span className="font-bold">{stats?.statusNia?.tidak_aktif || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                  <span>Belum Diverifikasi</span>
                </div>
                <span className="font-bold">{stats?.statusNia?.pending || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200 bg-primary/5 border-primary/20">
          <CardContent className="p-8 text-center flex flex-col justify-center h-full">
            <CreditCard className="w-12 h-12 text-primary mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-primary mb-2">Pusat Verifikasi Data</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Terdapat <strong>{stats?.menunggu || 0}</strong> pendaftar yang menunggu verifikasi pembayaran dan KTA.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
