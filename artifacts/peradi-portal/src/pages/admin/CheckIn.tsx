import { useState } from "react";
import { useGetAdminMe, getGetAdminMeQueryKey, useListPeserta, getListPesertaQueryKey, useUpdatePeserta, getGetPesertaQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, QrCode, CheckCircle, UserX, UserCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CheckIn() {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMutation = useUpdatePeserta();

  // Search only for specific names or NIA
  const { data: searchResults, isLoading } = useListPeserta({ search }, {
    query: {
      queryKey: getListPesertaQueryKey({ search }),
      enabled: search.length > 2, // only search if > 2 chars
    }
  });

  const handleCheckIn = (id: string, nama: string) => {
    updateMutation.mutate(
      { id, data: { hadir: true } },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListPesertaQueryKey({ search }) });
          toast({ title: "Berhasil", description: `${nama} telah ditandai HADIR.` });
        }
      }
    );
  };

  const handleCancelCheckIn = (id: string, nama: string) => {
    updateMutation.mutate(
      { id, data: { hadir: false } },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getListPesertaQueryKey({ search }) });
          toast({ title: "Dibatalkan", description: `Check-in ${nama} dibatalkan.` });
        }
      }
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex w-16 h-16 bg-blue-100 text-blue-600 rounded-full items-center justify-center mb-4">
          <QrCode className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold font-serif text-primary">Meja Check-In Peserta</h1>
        <p className="text-muted-foreground mt-2">Cari berdasarkan Nama atau NIA untuk memverifikasi kehadiran di lokasi acara.</p>
      </div>

      <Card className="shadow-lg border-primary/20">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
            <Input 
              placeholder="Ketik Nama Lengkap atau Nomor Induk Advokat (NIA)..." 
              className="pl-14 h-16 text-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          
          {search.length > 0 && search.length < 3 && (
            <div className="text-center mt-6 text-muted-foreground">Ketik minimal 3 karakter untuk mencari...</div>
          )}

          {isLoading && (
            <div className="text-center mt-6 text-muted-foreground">Mencari data...</div>
          )}

          {searchResults && searchResults.length > 0 && (
            <div className="mt-8 space-y-4">
              <h3 className="font-semibold text-lg border-b pb-2">Hasil Pencarian:</h3>
              <div className="space-y-3">
                {searchResults.map(p => (
                  <div key={p.id} className={`flex items-center justify-between p-4 rounded-lg border ${p.hadir ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-slate-200 hover:border-primary/50'} transition-colors`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-lg">{p.nama}</span>
                        {p.hadir && <Badge className="bg-blue-600">HADIR</Badge>}
                      </div>
                      <div className="text-sm font-mono text-muted-foreground">NIA: {p.nia} • HP: {p.hp}</div>
                      
                      {/* Validasi Status */}
                      <div className="flex gap-2 mt-2">
                        {p.statusNia === 'aktif' ? 
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3"/> NIA Aktif</span> : 
                          <span className="text-xs bg-rose-100 text-rose-700 px-2 py-1 rounded font-medium flex items-center gap-1"><XCircle className="w-3 h-3"/> NIA Bermasalah</span>
                        }
                        
                        {p.statusBayar === 'terverifikasi' ? 
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Pembayaran Lunas</span> : 
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded font-medium flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Belum Lunas</span>
                        }
                      </div>
                    </div>
                    
                    <div className="pl-4">
                      {p.statusNia === 'aktif' && p.statusBayar === 'terverifikasi' ? (
                        p.hadir ? (
                          <Button variant="outline" className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700" onClick={() => handleCancelCheckIn(p.id, p.nama)} disabled={updateMutation.isPending}>
                            <UserX className="w-4 h-4 mr-2" /> Batal Hadir
                          </Button>
                        ) : (
                          <Button size="lg" className="bg-primary hover:bg-primary/90 text-white" onClick={() => handleCheckIn(p.id, p.nama)} disabled={updateMutation.isPending}>
                            <UserCheck className="w-5 h-5 mr-2" /> Tandai Hadir
                          </Button>
                        )
                      ) : (
                        <div className="text-rose-500 text-sm font-semibold max-w-[120px] text-right leading-tight">
                          Tidak dapat check-in (Syarat belum lengkap)
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {searchResults && searchResults.length === 0 && search.length >= 3 && (
            <div className="text-center mt-8 py-8 bg-slate-50 rounded-lg border border-dashed text-slate-500">
              Tidak ditemukan data peserta dengan kata kunci "{search}".<br/>
              Pastikan ejaan nama atau nomor KTA sudah benar.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Needed to avoid typescript error from above import
import { AlertCircle } from "lucide-react";
