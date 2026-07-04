import { Card, CardContent } from "@/components/ui/card";

const agendaItems = [
  { time: "08:00 - 09:00", event: "Registrasi Ulang Peserta & Coffee Break" },
  { time: "09:00 - 09:30", event: "Pembukaan & Menyanyikan Lagu Indonesia Raya & Mars PERADI" },
  { time: "09:30 - 10:00", event: "Kata Sambutan (Ketua Panitia, Ketua DPC, DPN)" },
  { time: "10:00 - 10:30", event: "Pengesahan Jadwal Acara dan Tata Tertib MUSCAB II" },
  { time: "10:30 - 12:00", event: "Pemilihan dan Pengesahan Pimpinan Sidang Tetap" },
  { time: "12:00 - 13:00", event: "ISHOMA (Istirahat, Sholat, Makan)" },
  { time: "13:00 - 14:30", event: "Penyampaian Laporan Pertanggungjawaban (LPJ) Pengurus DPC Demisioner" },
  { time: "14:30 - 15:30", event: "Pandangan Umum dan Pengesahan LPJ" },
  { time: "15:30 - 17:00", event: "Penyampaian Visi & Misi Calon Ketua DPC" },
  { time: "17:00 - 18:00", event: "Proses Pemungutan dan Penghitungan Suara" },
  { time: "18:00 - 18:30", event: "Penetapan dan Pengesahan Ketua DPC Terpilih" },
  { time: "18:30 - 19:00", event: "Penutupan MUSCAB II & Doa" }
];

export default function Agenda({ setTab }: { setTab: (tab: string) => void }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Agenda Kegiatan</h1>
        <p className="text-muted-foreground">Jadwal pelaksanaan Musyawarah Cabang II pada 25 Juli 2026.</p>
      </div>

      <Card className="border-t-4 border-t-primary shadow-md overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-primary text-primary-foreground p-4 font-semibold text-lg flex">
            <div className="w-1/4 md:w-1/5 pl-4">Waktu (WIB)</div>
            <div className="w-3/4 md:w-4/5">Kegiatan</div>
          </div>
          <div className="divide-y divide-border">
            {agendaItems.map((item, index) => (
              <div 
                key={index} 
                className={`flex p-4 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/20'} hover:bg-muted/50 transition-colors`}
              >
                <div className="w-1/4 md:w-1/5 font-mono text-primary font-medium pl-4">{item.time}</div>
                <div className="w-3/4 md:w-4/5 text-foreground">{item.event}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-8 p-4 bg-muted/30 rounded-lg border border-border text-sm text-muted-foreground text-center">
        Catatan: Jadwal dapat berubah sewaktu-waktu sesuai dengan dinamika persidangan.
      </div>
    </div>
  );
}
