import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const pengumumanList = [
  {
    id: 1,
    title: "Pendaftaran MUSCAB II Resmi Dibuka",
    date: "1 Juni 2026",
    content: "Pendaftaran untuk menghadiri Musyawarah Cabang II DPC PERADI SAI Medan telah resmi dibuka. Seluruh anggota DPC PERADI SAI Medan diundang untuk mendaftarkan diri melalui portal ini. Batas akhir pendaftaran adalah 20 Juli 2026.",
    isNew: true
  },
  {
    id: 2,
    title: "Persyaratan Peserta MUSCAB II",
    date: "28 Mei 2026",
    content: "Setiap anggota yang mendaftar diwajibkan untuk: 1. Memiliki Kartu Tanda Advokat (KTA) PERADI yang masih berlaku. 2. Telah melunasi iuran keanggotaan. 3. Membayar biaya registrasi kegiatan sesuai ketentuan panitia.",
    isNew: false
  },
  {
    id: 3,
    title: "Lokasi dan Waktu Pelaksanaan",
    date: "15 Mei 2026",
    content: "MUSCAB II DPC PERADI SAI Medan akan diselenggarakan pada tanggal 25 Juli 2026 bertempat di Grand Inna Medan. Rangkaian acara akan dimulai pada pukul 08:00 WIB hingga selesai. Jadwal lengkap dapat dilihat pada halaman Agenda.",
    isNew: false
  }
];

export default function Pengumuman({ setTab }: { setTab: (tab: string) => void }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Pengumuman Panitia</h1>
        <p className="text-muted-foreground">Informasi resmi seputar pelaksanaan MUSCAB II DPC PERADI SAI Medan.</p>
      </div>

      <div className="space-y-6">
        {pengumumanList.map((item) => (
          <Card key={item.id} className={`overflow-hidden transition-all ${item.isNew ? 'border-l-4 border-l-accent' : ''}`}>
            <CardHeader className="bg-muted/30 pb-4">
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl text-primary">{item.title}</CardTitle>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm text-muted-foreground">{item.date}</span>
                  {item.isNew && <Badge className="bg-accent text-primary">Terbaru</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-foreground leading-relaxed">{item.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
