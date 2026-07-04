import { Card, CardContent } from "@/components/ui/card";

export default function TataTertib({ setTab }: { setTab: (tab: string) => void }) {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Tata Tertib MUSCAB II</h1>
        <p className="text-muted-foreground">Rancangan Peraturan dan Tata Tertib Pelaksanaan Musyawarah Cabang.</p>
      </div>

      <Card className="border-t-4 border-t-accent shadow-md">
        <CardContent className="p-8 prose prose-blue max-w-none text-foreground">
          <h2 className="text-xl font-bold text-primary border-b pb-2">BAB I - KETENTUAN UMUM</h2>
          <p>
            <strong>Pasal 1</strong><br />
            Musyawarah Cabang II DPC PERADI SAI Medan, selanjutnya disingkat MUSCAB II, merupakan forum pengambilan keputusan tertinggi di tingkat cabang yang diselenggarakan berdasarkan Anggaran Dasar dan Anggaran Rumah Tangga PERADI SAI.
          </p>

          <h2 className="text-xl font-bold text-primary border-b pb-2 mt-6">BAB II - PESERTA DAN PENINJAU</h2>
          <p>
            <strong>Pasal 2</strong><br />
            1. Peserta MUSCAB II adalah anggota biasa DPC PERADI SAI Medan yang memiliki Kartu Tanda Advokat (KTA) yang masih berlaku.<br />
            2. Peninjau adalah pihak yang diundang oleh Panitia Pengarah atau DPN PERADI SAI.
          </p>
          <p>
            <strong>Pasal 3</strong><br />
            Hak dan Kewajiban Peserta:<br />
            1. Mengikuti seluruh rangkaian acara MUSCAB II.<br />
            2. Mengajukan pendapat, saran, dan pertanyaan melalui pimpinan sidang.<br />
            3. Memiliki hak suara (memilih dan dipilih) bagi peserta yang memenuhi syarat.
          </p>

          <h2 className="text-xl font-bold text-primary border-b pb-2 mt-6">BAB III - PERSIDANGAN</h2>
          <p>
            <strong>Pasal 4</strong><br />
            Jenis persidangan dalam MUSCAB II terdiri dari:<br />
            1. Sidang Paripurna<br />
            2. Sidang Komisi
          </p>
          <p>
            <strong>Pasal 5</strong><br />
            Pimpinan Sidang Sementara adalah Panitia Pengarah (Steering Committee). Pimpinan Sidang Tetap dipilih dari dan oleh peserta MUSCAB II.
          </p>

          <div className="mt-8 p-4 bg-muted rounded-md text-sm italic text-muted-foreground">
            Catatan: Tata Tertib selengkapnya akan dibahas dan disahkan pada Sidang Paripurna I.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
