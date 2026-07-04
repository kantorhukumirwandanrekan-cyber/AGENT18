import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const dokumenList = [
  {
    title: "Draft Tata Tertib MUSCAB II",
    description: "Rancangan tata tertib yang akan dibahas pada Sidang Paripurna.",
    type: "PDF",
    size: "2.4 MB"
  },
  {
    title: "Buku Panduan MUSCAB II",
    description: "Informasi lengkap mengenai jadwal, lokasi, dan panduan acara.",
    type: "PDF",
    size: "5.1 MB"
  },
  {
    title: "Materi Sidang Komisi",
    description: "Bahan bahasan untuk sidang komisi A, B, dan C.",
    type: "PDF",
    size: "3.8 MB"
  },
  {
    title: "Formulir Pendaftaran Calon Ketua",
    description: "Formulir resmi untuk pendaftaran Calon Ketua DPC PERADI SAI Medan.",
    type: "DOCX",
    size: "1.2 MB"
  }
];

export default function Dokumen({ setTab }: { setTab: (tab: string) => void }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Dokumen Resmi</h1>
        <p className="text-muted-foreground">Unduh materi dan dokumen terkait MUSCAB II DPC PERADI SAI Medan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dokumenList.map((doc, index) => (
          <Card key={index} className="border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-primary/10 text-primary px-3 py-1 rounded text-xs font-semibold font-mono">
                  {doc.type}
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  {doc.size}
                </div>
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{doc.title}</h3>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                {doc.description}
              </p>
              <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground group">
                <Download className="w-4 h-4 mr-2 group-hover:-translate-y-1 transition-transform" />
                Unduh Dokumen
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
