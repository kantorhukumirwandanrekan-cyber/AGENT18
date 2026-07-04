import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const formSchema = z.object({
  nama: z.string().min(3, "Nama lengkap harus diisi"),
  nia: z.string().min(3, "NIA harus diisi"),
  alamat: z.string().optional(),
  hp: z.string().min(10, "Nomor HP tidak valid"),
  email: z.string().email("Email tidak valid"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Daftar({ setTab }: { setTab: (tab: string) => void }) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [files, setFiles] = useState({
    selfie: null as File | null,
    fotoKta: null as File | null,
    buktiBayar: null as File | null,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nama: "",
      nia: "",
      alamat: "",
      hp: "",
      email: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof files) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles({ ...files, [fieldName]: e.target.files[0] });
    }
  };

  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      formData.append("nama", values.nama);
      formData.append("nia", values.nia);
      if (values.alamat) formData.append("alamat", values.alamat);
      formData.append("hp", values.hp);
      formData.append("email", values.email);
      
      if (files.selfie) formData.append("selfie", files.selfie);
      if (files.fotoKta) formData.append("fotoKta", files.fotoKta);
      if (files.buktiBayar) formData.append("buktiBayar", files.buktiBayar);

      const response = await fetch("/api/peserta/daftar", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Gagal mendaftar");
      }

      toast({
        title: "Pendaftaran Berhasil",
        description: "Data Anda telah tersimpan dan sedang menunggu verifikasi panitia.",
      });
      
      form.reset();
      setFiles({ selfie: null, fotoKta: null, buktiBayar: null });
      setTab('/');
      
    } catch (error) {
      toast({
        title: "Pendaftaran Gagal",
        description: "Terjadi kesalahan saat memproses pendaftaran. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold font-serif text-primary mb-2">Pendaftaran Peserta</h1>
        <p className="text-muted-foreground">Silakan lengkapi form pendaftaran MUSCAB II DPC PERADI SAI Medan.</p>
      </div>

      <Card className="border-t-4 border-t-accent shadow-md">
        <CardHeader>
          <CardTitle>Form Pendaftaran</CardTitle>
          <CardDescription>
            Mohon isi data diri sesuai dengan identitas resmi PERADI.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="nama"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Lengkap (Gelar)</FormLabel>
                      <FormControl>
                        <Input placeholder="Budi Santoso, S.H., M.H." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nomor Induk Advokat (NIA)</FormLabel>
                      <FormControl>
                        <Input placeholder="12.12345" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nomor WhatsApp</FormLabel>
                      <FormControl>
                        <Input placeholder="081234567890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="budi@example.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="alamat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alamat Lengkap</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Jl. Sudirman No. 123, Medan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4 border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold text-primary">Upload Dokumen</h3>
                <p className="text-sm text-muted-foreground mb-4">Pastikan gambar jelas dan dapat dibaca. Format: JPG/PNG/PDF.</p>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Foto Selfie Terkini</label>
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "selfie")}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Scan / Foto KTA PERADI</label>
                    <Input 
                      type="file" 
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileChange(e, "fotoKta")}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Bukti Pembayaran Registrasi</label>
                    <Input 
                      type="file" 
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileChange(e, "buktiBayar")}
                    />
                    <p className="text-sm text-muted-foreground">
                      Transfer ke Rekening Bank Mandiri 123-456-7890 a.n Panitia Muscab II
                    </p>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-8" disabled={isSubmitting}>
                {isSubmitting ? "Mengirim Data..." : "Kirim Pendaftaran"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
