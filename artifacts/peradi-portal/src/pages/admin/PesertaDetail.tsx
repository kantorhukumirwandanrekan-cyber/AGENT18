import { useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { 
  useGetPeserta, 
  getGetPesertaQueryKey, 
  useUpdatePeserta,
  useGetAdminMe,
  getGetAdminMeQueryKey,
  PesertaUpdateStatusNia,
  PesertaUpdateStatusBayar
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ArrowLeft, CheckCircle, XCircle, CreditCard, IdCard, User, AlertCircle, Trash2, UserCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useDeletePeserta } from "@workspace/api-client-react";

export default function PesertaDetail() {
  const [, params] = useRoute("/admin/peserta/:id");
  const [, setLocation] = useLocation();
  const id = params?.id || "";
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user } = useGetAdminMe({ query: { queryKey: getGetAdminMeQueryKey() } });
  
  const { data: peserta, isLoading } = useGetPeserta(id, {
    query: {
      queryKey: getGetPesertaQueryKey(id),
      enabled: !!id
    }
  });

  const updateMutation = useUpdatePeserta();
  const deleteMutation = useDeletePeserta();

  const [catatan, setCatatan] = useState("");
  const [isEditingCatatan, setIsEditingCatatan] = useState(false);

  if (isLoading) return <div>Loading...</div>;
  if (!peserta) return <div>Peserta tidak ditemukan</div>;

  const canEditNia = user?.role === "full_access" || user?.role === "registrasi";
  const canEditBayar = user?.role === "full_access" || user?.role === "keuangan";
  const canCheckIn = user?.role === "full_access" || user?.role === "registrasi";
  const canDelete = user?.role === "full_access";

  const handleUpdateStatus = (field: "statusNia" | "statusBayar" | "hadir", value: any) => {
    updateMutation.mutate(
      { id, data: { [field]: value } },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(getGetPesertaQueryKey(id), data);
          toast({ title: "Status diperbarui" });
        }
      }
    );
  };

  const handleUpdateCatatan = () => {
    updateMutation.mutate(
      { id, data: { catatanAdmin: catatan } },
      {
        onSuccess: (data) => {
          queryClient.setQueryData(getGetPesertaQueryKey(id), data);
          setIsEditingCatatan(false);
          toast({ title: "Catatan disimpan" });
        }
      }
    );
  };

  const handleDelete = () => {
    if (confirm("Yakin ingin menghapus data peserta ini secara permanen?")) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            toast({ title: "Peserta dihapus" });
            setLocation("/admin/peserta");
          }
        }
      );
    }
  };

  const ImagePreview = ({ path, label }: { path?: string | null, label: string }) => {
    if (!path) return <div className="p-8 text-center border-2 border-dashed rounded-lg bg-slate-50 text-slate-400">Tidak ada {label}</div>;
    return (
      <Dialog>
        <DialogTrigger asChild>
          <div className="cursor-pointer overflow-hidden rounded-lg border hover:border-primary transition-colors group relative aspect-[4/3] bg-slate-100 flex items-center justify-center">
            <img src={`/api${path}`} alt={label} className="max-h-full object-contain" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white font-medium">Klik untuk perbesar</span>
            </div>
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-4xl p-1 bg-transparent border-none shadow-none">
          <img src={`/api${path}`} alt={label} className="w-full h-auto max-h-[80vh] object-contain rounded-lg" />
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/peserta">
            <Button variant="outline" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-serif text-primary">Detail Peserta</h1>
            <p className="text-muted-foreground text-sm">ID: {peserta.id}</p>
          </div>
        </div>
        
        {canDelete && (
          <Button variant="destructive" size="sm" onClick={handleDelete} className="gap-2">
            <Trash2 className="w-4 h-4" /> Hapus Data
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Kolom Kiri: Biodata & Dokumen */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="border-b bg-slate-50/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" /> Biodata Diri
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Nama Lengkap</Label>
                  <div className="font-semibold text-lg">{peserta.nama}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Nomor Induk Advokat</Label>
                  <div className="font-mono text-lg">{peserta.nia}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Kontak</Label>
                  <div>{peserta.hp}</div>
                  <div className="text-muted-foreground text-sm">{peserta.email}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Alamat</Label>
                  <div>{peserta.alamat || "-"}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardHeader className="border-b bg-slate-50/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                Lampiran Dokumen
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-center block">Foto Selfie</Label>
                  <ImagePreview path={peserta.selfiePath} label="Selfie" />
                </div>
                <div className="space-y-2">
                  <Label className="text-center block">Kartu Tanda Advokat</Label>
                  <ImagePreview path={peserta.fotoKtaPath} label="KTA" />
                </div>
                <div className="space-y-2">
                  <Label className="text-center block">Bukti Pembayaran</Label>
                  <ImagePreview path={peserta.buktiPath} label="Bukti Bayar" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Verifikasi & Status */}
        <div className="space-y-6">
          <Card className="shadow-sm border-slate-200 border-t-4 border-t-primary">
            <CardHeader className="bg-slate-50/50 pb-4 border-b">
              <CardTitle className="text-lg">Panel Verifikasi</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              
              {/* Status NIA */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 font-semibold">
                    <IdCard className="w-4 h-4" /> Status NIA
                  </Label>
                  {peserta.statusNia === "aktif" && <Badge className="bg-emerald-100 text-emerald-700">Aktif</Badge>}
                  {peserta.statusNia === "tidak_aktif" && <Badge variant="destructive">Tidak Aktif</Badge>}
                  {peserta.statusNia === "pending" && <Badge variant="outline">Pending</Badge>}
                </div>
                
                {canEditNia ? (
                  <Select 
                    value={peserta.statusNia} 
                    onValueChange={(v) => handleUpdateStatus("statusNia", v)}
                    disabled={updateMutation.isPending}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="aktif">Aktif (Sah)</SelectItem>
                      <SelectItem value="tidak_aktif">Tidak Aktif (Gugur)</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="text-sm text-muted-foreground italic">Anda tidak memiliki akses mengubah status NIA.</div>
                )}
              </div>

              <div className="h-px bg-border"></div>

              {/* Status Pembayaran */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 font-semibold">
                    <CreditCard className="w-4 h-4" /> Verifikasi Pembayaran
                  </Label>
                  {peserta.statusBayar === "terverifikasi" && <Badge className="bg-emerald-100 text-emerald-700">Lunas</Badge>}
                  {peserta.statusBayar === "ditolak" && <Badge variant="destructive">Ditolak</Badge>}
                  {peserta.statusBayar === "menunggu" && <Badge variant="outline" className="border-amber-200 text-amber-700 bg-amber-50">Menunggu</Badge>}
                </div>
                
                {canEditBayar ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant={peserta.statusBayar === "terverifikasi" ? "default" : "outline"}
                      className={peserta.statusBayar === "terverifikasi" ? "bg-emerald-600 hover:bg-emerald-700" : "hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200"}
                      onClick={() => handleUpdateStatus("statusBayar", "terverifikasi")}
                      disabled={updateMutation.isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" /> Terima
                    </Button>
                    <Button 
                      variant={peserta.statusBayar === "ditolak" ? "destructive" : "outline"}
                      className={peserta.statusBayar !== "ditolak" ? "hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200" : ""}
                      onClick={() => handleUpdateStatus("statusBayar", "ditolak")}
                      disabled={updateMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" /> Tolak
                    </Button>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground italic">Anda tidak memiliki akses verifikasi keuangan.</div>
                )}
              </div>

              <div className="h-px bg-border"></div>

              {/* Status Kehadiran (Check-In) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 font-semibold">
                    <UserCheck className="w-4 h-4" /> Status Kehadiran (Hari H)
                  </Label>
                  {peserta.hadir ? (
                    <Badge className="bg-blue-100 text-blue-700">Sudah Check-In</Badge>
                  ) : (
                    <Badge variant="outline">Belum Hadir</Badge>
                  )}
                </div>
                
                {canCheckIn ? (
                  <Button 
                    className="w-full" 
                    variant={peserta.hadir ? "outline" : "default"}
                    onClick={() => handleUpdateStatus("hadir", !peserta.hadir)}
                    disabled={updateMutation.isPending || peserta.statusBayar !== "terverifikasi" || peserta.statusNia !== "aktif"}
                  >
                    {peserta.hadir ? "Batalkan Check-In" : "Tandai Hadir Sekarang"}
                  </Button>
                ) : null}
                {peserta.statusBayar !== "terverifikasi" || peserta.statusNia !== "aktif" ? (
                  <div className="text-xs text-amber-600 flex items-start gap-1">
                    <AlertCircle className="w-3 h-3 mt-0.5" />
                    <span>Tidak bisa check-in sebelum status NIA dan Pembayaran terverifikasi.</span>
                  </div>
                ) : null}
              </div>

            </CardContent>
          </Card>

          {/* Catatan Admin */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-md">Catatan Internal Admin</CardTitle>
            </CardHeader>
            <CardContent>
              {isEditingCatatan ? (
                <div className="space-y-3">
                  <Textarea 
                    value={catatan} 
                    onChange={(e) => setCatatan(e.target.value)} 
                    placeholder="Tambahkan catatan khusus..."
                    rows={4}
                  />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setIsEditingCatatan(false)}>Batal</Button>
                    <Button size="sm" onClick={handleUpdateCatatan} disabled={updateMutation.isPending}>Simpan</Button>
                  </div>
                </div>
              ) : (
                <div 
                  className="p-3 bg-slate-50 border rounded-md text-sm min-h-24 cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => {
                    setCatatan(peserta.catatanAdmin || "");
                    setIsEditingCatatan(true);
                  }}
                >
                  {peserta.catatanAdmin ? peserta.catatanAdmin : <span className="text-slate-400 italic">Klik untuk menambahkan catatan...</span>}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
