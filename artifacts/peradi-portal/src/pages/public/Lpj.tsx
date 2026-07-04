import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default function Lpj({ setTab }: { setTab: (tab: string) => void }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Laporan Pertanggungjawaban</h1>
        <p className="text-muted-foreground">LPJ Pengurus DPC PERADI SAI Medan Periode 2021-2026.</p>
      </div>

      <Card className="border border-border shadow-md">
        <CardContent className="p-8 text-center flex flex-col items-center">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
            <div className="text-4xl font-serif text-primary opacity-50">LPJ</div>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Dokumen LPJ Belum Tersedia</h2>
          <p className="text-muted-foreground max-w-lg mb-8">
            Dokumen Laporan Pertanggungjawaban (LPJ) Pengurus DPC PERADI SAI Medan akan diunggah setelah dibacakan dan disahkan pada Sidang Paripurna MUSCAB II.
          </p>
          <Button disabled className="bg-muted text-muted-foreground cursor-not-allowed">
            <Download className="w-4 h-4 mr-2" />
            Unduh Dokumen LPJ
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
