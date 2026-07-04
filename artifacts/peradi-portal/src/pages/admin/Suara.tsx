import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAdminSuara,
  useCreateSuara,
  useUpdateSuara,
  useDeleteSuara,
  getGetAdminSuaraQueryKey,
} from "@workspace/api-client-react";
import type { SuaraMuscab, PosisiEnum } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const POSISI_OPTIONS = [
  { value: "ketua_dpc", label: "Ketua DPC" },
  { value: "sekretaris_cabang", label: "Sekretaris Cabang" },
  { value: "bendahara", label: "Bendahara" },
];

function labelPosisi(p: string) {
  return POSISI_OPTIONS.find((o) => o.value === p)?.label ?? p;
}

export default function Suara() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading, error: loadError } = useGetAdminSuara();

  // Form tambah calon
  const [posisi, setPosisi] = useState<PosisiEnum>("ketua_dpc");
  const [nomorUrut, setNomorUrut] = useState("");
  const [namaCalon, setNamaCalon] = useState("");
  const [jumlahAwal, setJumlahAwal] = useState("0");

  // Edit mode
  const [editing, setEditing] = useState<{ id: string; jumlah: string; nama: string } | null>(null);

  const createMut = useCreateSuara({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminSuaraQueryKey() });
        setNamaCalon(""); setNomorUrut(""); setJumlahAwal("0");
        toast({ title: "Calon berhasil ditambahkan" });
      },
      onError: () => toast({ title: "Gagal menambahkan calon", variant: "destructive" }),
    },
  });

  const updateMut = useUpdateSuara({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminSuaraQueryKey() });
        setEditing(null);
        toast({ title: "Suara berhasil diperbarui" });
      },
      onError: () => toast({ title: "Gagal memperbarui", variant: "destructive" }),
    },
  });

  const deleteMut = useDeleteSuara({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminSuaraQueryKey() });
        toast({ title: "Calon dihapus" });
      },
      onError: () => toast({ title: "Gagal menghapus", variant: "destructive" }),
    },
  });

  // Group by posisi
  const grouped: Record<string, SuaraMuscab[]> = {};
  for (const row of data ?? []) {
    if (!grouped[row.posisi]) grouped[row.posisi] = [];
    grouped[row.posisi]!.push(row);
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-primary">Input Hasil Pemilihan</h1>

      {/* Form tambah calon */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tambah Calon Baru</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Label className="text-xs mb-1 block">Posisi</Label>
            <select
              value={posisi}
              onChange={(e) => setPosisi(e.target.value as PosisiEnum)}
              className="w-full border rounded px-3 py-2 text-sm bg-background"
            >
              {POSISI_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs mb-1 block">Nomor Urut</Label>
            <Input
              type="number" min={1} value={nomorUrut}
              onChange={(e) => setNomorUrut(e.target.value)}
              placeholder="1"
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <Label className="text-xs mb-1 block">Nama Calon</Label>
            <Input
              value={namaCalon}
              onChange={(e) => setNamaCalon(e.target.value)}
              placeholder="Nama lengkap calon"
            />
          </div>
          <div>
            <Label className="text-xs mb-1 block">Suara Awal</Label>
            <Input
              type="number" min={0} value={jumlahAwal}
              onChange={(e) => setJumlahAwal(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="col-span-2 md:col-span-4 flex justify-end">
            <Button
              onClick={() =>
                createMut.mutate({
                  data: {
                    posisi,
                    nomorUrut: Number(nomorUrut) || 1,
                    namaCalon,
                    jumlahSuara: Number(jumlahAwal) || 0,
                  },
                })
              }
              disabled={!namaCalon.trim() || !nomorUrut || createMut.isPending}
            >
              {createMut.isPending ? "Menyimpan…" : "Tambah Calon"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data per posisi */}
      {isLoading ? (
        <p className="text-muted-foreground text-center py-8">Memuat data…</p>
      ) : loadError ? (
        <Card className="border-destructive/50">
          <CardContent className="py-10 text-center text-destructive">
            <p className="font-medium">Gagal memuat data — akses ditolak atau server error.</p>
            <p className="text-sm text-muted-foreground mt-1">Pastikan Anda login sebagai <strong>full_access</strong>.</p>
          </CardContent>
        </Card>
      ) : Object.keys(grouped).length === 0 ? (
        <Card className="border-dashed border-2 shadow-none">
          <CardContent className="py-12 text-center text-muted-foreground">
            Belum ada data. Tambahkan calon di atas.
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([p, calons]) => (
          <Card key={p}>
            <CardHeader className="pb-2 border-b bg-muted/20">
              <CardTitle className="text-base">{labelPosisi(p)}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground border-b">
                    <th className="text-left px-4 py-2 w-8">No</th>
                    <th className="text-left px-4 py-2">Nama Calon</th>
                    <th className="text-right px-4 py-2 w-28">Suara</th>
                    <th className="text-right px-4 py-2 w-36">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {calons
                    .slice()
                    .sort((a, b) => a.nomorUrut - b.nomorUrut)
                    .map((c) => (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-muted/10">
                        <td className="px-4 py-3 font-bold text-primary">{c.nomorUrut}</td>
                        <td className="px-4 py-3">
                          {editing?.id === c.id ? (
                            <Input
                              value={editing.nama}
                              onChange={(e) => setEditing({ ...editing, nama: e.target.value })}
                              className="h-8 text-sm"
                            />
                          ) : (
                            <span className="font-medium">{c.namaCalon}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {editing?.id === c.id ? (
                            <Input
                              type="number" min={0}
                              value={editing.jumlah}
                              onChange={(e) => setEditing({ ...editing, jumlah: e.target.value })}
                              className="h-8 text-sm text-right w-24 ml-auto"
                            />
                          ) : (
                            <span className="font-bold text-primary">{c.jumlahSuara}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex gap-2 justify-end">
                            {editing?.id === c.id ? (
                              <>
                                <Button
                                  size="sm" variant="default"
                                  onClick={() =>
                                    updateMut.mutate({
                                      id: c.id,
                                      data: {
                                        jumlahSuara: Number(editing.jumlah) || 0,
                                        namaCalon: editing.nama,
                                      },
                                    })
                                  }
                                  disabled={updateMut.isPending}
                                >
                                  Simpan
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setEditing(null)}>
                                  Batal
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  size="sm" variant="outline"
                                  onClick={() =>
                                    setEditing({ id: c.id, jumlah: String(c.jumlahSuara), nama: c.namaCalon })
                                  }
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="sm" variant="destructive"
                                  onClick={() => {
                                    if (confirm(`Hapus ${c.namaCalon}?`)) deleteMut.mutate({ id: c.id });
                                  }}
                                >
                                  Hapus
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
