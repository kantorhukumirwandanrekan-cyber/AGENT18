import { useState } from "react";
import { Link } from "wouter";
import { useListPeserta, getListPesertaQueryKey, useGetAdminMe, getGetAdminMeQueryKey, ListPesertaStatusBayar, ListPesertaStatusNia } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Filter } from "lucide-react";
import { format } from "date-fns";

export default function PesertaList() {
  const [search, setSearch] = useState("");
  const [statusBayar, setStatusBayar] = useState<ListPesertaStatusBayar | "all">("all");
  const [statusNia, setStatusNia] = useState<ListPesertaStatusNia | "all">("all");

  const { data: user } = useGetAdminMe({ query: { queryKey: getGetAdminMeQueryKey() } });

  const queryParams = {
    ...(search ? { search } : {}),
    ...(statusBayar !== "all" ? { statusBayar: statusBayar as ListPesertaStatusBayar } : {}),
    ...(statusNia !== "all" ? { statusNia: statusNia as ListPesertaStatusNia } : {}),
  };

  const { data: peserta, isLoading } = useListPeserta(queryParams, {
    query: {
      queryKey: getListPesertaQueryKey(queryParams),
    }
  });

  const getStatusBayarBadge = (status: string) => {
    switch (status) {
      case "terverifikasi": return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">Terverifikasi</Badge>;
      case "ditolak": return <Badge variant="destructive">Ditolak</Badge>;
      default: return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Menunggu</Badge>;
    }
  };

  const getStatusNiaBadge = (status: string) => {
    switch (status) {
      case "aktif": return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">Aktif</Badge>;
      case "tidak_aktif": return <Badge variant="destructive">Tidak Aktif</Badge>;
      default: return <Badge variant="outline" className="text-slate-500">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-primary">Data Pendaftar</h1>
          <p className="text-muted-foreground mt-1">Kelola dan verifikasi peserta MUSCAB II.</p>
        </div>
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-4 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Cari nama, NIA, email, atau HP..." 
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex gap-4">
              <Select value={statusBayar} onValueChange={(val: any) => setStatusBayar(val)}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Status Pembayaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Pembayaran</SelectItem>
                  <SelectItem value="menunggu">Menunggu</SelectItem>
                  <SelectItem value="terverifikasi">Terverifikasi</SelectItem>
                  <SelectItem value="ditolak">Ditolak</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusNia} onValueChange={(val: any) => setStatusNia(val)}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Status NIA" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status NIA</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="aktif">Aktif</SelectItem>
                  <SelectItem value="tidak_aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Nama & Kontak</TableHead>
                <TableHead>NIA</TableHead>
                <TableHead>Waktu Daftar</TableHead>
                <TableHead>Status Pembayaran</TableHead>
                <TableHead>Status NIA</TableHead>
                <TableHead>Kehadiran</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">Loading data...</TableCell>
                </TableRow>
              ) : peserta?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                    Tidak ada pendaftar yang ditemukan
                  </TableCell>
                </TableRow>
              ) : (
                peserta?.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium text-primary">{p.nama}</div>
                      <div className="text-xs text-muted-foreground">{p.email} • {p.hp}</div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{p.nia}</TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(p.createdAt), "dd MMM yyyy, HH:mm")}
                    </TableCell>
                    <TableCell>{getStatusBayarBadge(p.statusBayar)}</TableCell>
                    <TableCell>{getStatusNiaBadge(p.statusNia)}</TableCell>
                    <TableCell>
                      {p.hadir ? (
                        <Badge className="bg-blue-100 text-blue-700">Hadir</Badge>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/admin/peserta/${p.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-primary">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
