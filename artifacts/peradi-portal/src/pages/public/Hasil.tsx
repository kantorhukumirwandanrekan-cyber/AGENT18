import { useGetHasilPemilihan, getGetHasilPemilihanQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const LABEL_POSISI: Record<string, string> = {
  ketua_dpc: "Pemilihan Ketua DPC",
  sekretaris_cabang: "Pemilihan Sekretaris Cabang",
  bendahara: "Pemilihan Bendahara",
};

function labelPosisi(posisi: string) {
  return LABEL_POSISI[posisi] ?? posisi.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const COLORS = ["text-primary", "text-accent", "text-emerald-600", "text-rose-500"];
const BAR_COLORS = ["[&>div]:bg-primary", "[&>div]:bg-accent", "[&>div]:bg-emerald-600", "[&>div]:bg-rose-500"];

export default function Hasil() {
  const { data, isLoading, error, refetch } = useGetHasilPemilihan({
    query: { queryKey: getGetHasilPemilihanQueryKey(), refetchInterval: 15_000 },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">
        Memuat data hasil pemilihan…
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-destructive font-medium mb-4">Gagal memuat data hasil pemilihan.</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 rounded bg-primary text-primary-foreground text-sm"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  const hasData = data && data.length > 0;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Hasil Pemilihan</h1>
        <p className="text-muted-foreground">
          Rekapitulasi perolehan suara Pengurus DPC PERADI SAI Medan.
        </p>
        <div className="flex items-center justify-center gap-2 mt-2">
          <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-muted-foreground">Live — diperbarui setiap 15 detik</span>
        </div>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 shadow-none">
          <CardContent className="py-16 text-center text-muted-foreground">
            <p className="text-lg font-medium mb-2">Belum ada data pemilihan</p>
            <p className="text-sm">Data hasil pemilihan akan muncul di sini setelah admin mengisi perolehan suara.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {data.map((posisiData) => (
            <Card key={posisiData.posisi} className="border-t-4 border-t-primary shadow-md">
              <CardHeader className="bg-muted/30 pb-4 border-b">
                <CardTitle className="text-xl text-center">
                  {labelPosisi(posisiData.posisi)}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="space-y-7">
                  {posisiData.calon
                    .slice()
                    .sort((a, b) => a.nomorUrut - b.nomorUrut)
                    .map((calon, idx) => (
                      <div key={calon.id}>
                        <div className="flex justify-between mb-2">
                          <div className="font-bold text-lg text-foreground">
                            {calon.namaCalon || `Calon Nomor ${calon.nomorUrut}`}
                          </div>
                          <div className={`font-bold text-lg ${COLORS[idx % COLORS.length]}`}>
                            {calon.jumlahSuara} Suara ({calon.persen}%)
                          </div>
                        </div>
                        <Progress
                          value={calon.persen}
                          className={`h-4 bg-muted ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                        />
                      </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t text-center text-sm font-medium text-muted-foreground">
                  Total Suara Sah: {posisiData.totalSuara} Suara
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
