import { logger } from "./logger";

const FONNTE_API_KEY = process.env["FONNTE_API_KEY"];

async function kirimWA(target: string, message: string) {
  if (!FONNTE_API_KEY) {
    logger.warn("FONNTE_API_KEY tidak di-set, notifikasi WA di-skip");
    return;
  }

  const normalized = target.replace(/^0/, "62").replace(/\D/g, "");

  try {
    await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        Authorization: FONNTE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ target: normalized, message }),
    });
  } catch (err) {
    logger.warn({ err }, "Gagal kirim notifikasi WA");
  }
}

export function kirimVerifikasiPembayaran(nama: string, hp: string, nia: string) {
  void kirimWA(
    hp,
    `Yth. ${nama},\n\nPembayaran Anda untuk MUSCAB II DPC PERADI SAI Medan telah *TERVERIFIKASI*.\nNIA: ${nia}\n\nSelamat, Anda resmi sebagai peserta. Sampai jumpa pada 25 Juli 2026 di Grand Inna Medan.\n\n*DPC PERADI SAI Medan*`
  );
}

export function kirimPembayaranDitolak(nama: string, hp: string, nia: string, catatan: string) {
  void kirimWA(
    hp,
    `Yth. ${nama},\n\nMohon maaf, pembayaran MUSCAB II DPC PERADI SAI Medan Anda *DITOLAK*.\nNIA: ${nia}\nCatatan: ${catatan || "-"}\n\nSilakan hubungi panitia untuk informasi lebih lanjut.\n\n*DPC PERADI SAI Medan*`
  );
}

export function kirimKonfirmasiCheckIn(nama: string, hp: string) {
  void kirimWA(
    hp,
    `Yth. ${nama},\n\nKehadiran Anda pada MUSCAB II DPC PERADI SAI Medan telah *DIKONFIRMASI*. Selamat datang!\n\n*DPC PERADI SAI Medan*`
  );
}
