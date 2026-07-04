import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Hasil({ setTab }: { setTab: (tab: string) => void }) {
  // Static data as requested
  const totalSuaraKetua = 72 + 48;
  const persenKetua1 = Math.round((72 / totalSuaraKetua) * 100);
  const persenKetua2 = Math.round((48 / totalSuaraKetua) * 100);

  const totalSuaraSekjend = 65 + 55;
  const persenSekjend1 = Math.round((65 / totalSuaraSekjend) * 100);
  const persenSekjend2 = Math.round((55 / totalSuaraSekjend) * 100);

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Hasil Pemilihan</h1>
        <p className="text-muted-foreground">Rekapitulasi perolehan suara Pengurus DPC PERADI SAI Medan.</p>
      </div>

      <div className="space-y-8">
        <Card className="border-t-4 border-t-primary shadow-md">
          <CardHeader className="bg-muted/30 pb-4 border-b">
            <CardTitle className="text-xl text-center">Pemilihan Ketua DPC</CardTitle>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <div className="font-bold text-lg text-foreground">Calon Nomor 1</div>
                  <div className="font-bold text-lg text-primary">72 Suara ({persenKetua1}%)</div>
                </div>
                <Progress value={persenKetua1} className="h-4 bg-muted [&>div]:bg-primary" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <div className="font-bold text-lg text-foreground">Calon Nomor 2</div>
                  <div className="font-bold text-lg text-accent">48 Suara ({persenKetua2}%)</div>
                </div>
                <Progress value={persenKetua2} className="h-4 bg-muted [&>div]:bg-accent" />
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t text-center text-sm font-medium text-muted-foreground">
              Total Suara Sah: {totalSuaraKetua} Suara
            </div>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-primary shadow-md">
          <CardHeader className="bg-muted/30 pb-4 border-b">
            <CardTitle className="text-xl text-center">Pemilihan Sekretaris Cabang</CardTitle>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <div className="font-bold text-lg text-foreground">Calon Nomor 1</div>
                  <div className="font-bold text-lg text-primary">65 Suara ({persenSekjend1}%)</div>
                </div>
                <Progress value={persenSekjend1} className="h-4 bg-muted [&>div]:bg-primary" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <div className="font-bold text-lg text-foreground">Calon Nomor 2</div>
                  <div className="font-bold text-lg text-accent">55 Suara ({persenSekjend2}%)</div>
                </div>
                <Progress value={persenSekjend2} className="h-4 bg-muted [&>div]:bg-accent" />
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t text-center text-sm font-medium text-muted-foreground">
              Total Suara Sah: {totalSuaraSekjend} Suara
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
