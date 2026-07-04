import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, pesertaMuscabTable } from "@workspace/db";
import { eq, or, count, sql } from "drizzle-orm";
import {
  DaftarPesertaBody,
  CekPesertaQueryParams,
} from "@workspace/api-zod";

const router = Router();

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Map allowed MIME types to safe extensions — never trust originalname extension.
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] ?? ".bin";
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/jpg", "image/webp", "application/pdf"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Hanya file gambar atau PDF yang diizinkan"));
    }
  },
});

// GET /api/peserta/cek
router.get("/cek", async (req, res) => {
  const parsed = CekPesertaQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Parameter tidak valid" });
    return;
  }

  const { nia, hp } = parsed.data;
  if (!nia && !hp) {
    res.status(400).json({ error: "Isi NIA atau HP" });
    return;
  }

  const conditions = [];
  if (nia) conditions.push(eq(pesertaMuscabTable.nia, nia));
  if (hp) conditions.push(eq(pesertaMuscabTable.hp, hp));

  const results = await db
    .select()
    .from(pesertaMuscabTable)
    .where(or(...conditions))
    .limit(1);

  if (results.length === 0) {
    res.status(404).json({ found: false, nama: null, nia: null, statusNia: null, statusBayar: null, hadir: null });
    return;
  }

  const p = results[0];
  res.json({
    found: true,
    nama: p.nama,
    nia: p.nia,
    statusNia: p.statusNia,
    statusBayar: p.statusBayar,
    hadir: p.hadir,
  });
});

// POST /api/peserta/daftar
router.post(
  "/daftar",
  upload.fields([
    { name: "selfie", maxCount: 1 },
    { name: "fotoKta", maxCount: 1 },
    { name: "buktiBayar", maxCount: 1 },
  ]),
  async (req, res) => {
    const parsed = DaftarPesertaBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Data tidak valid", detail: parsed.error.issues });
      return;
    }

    const { nama, nia, alamat, hp, email } = parsed.data;

    const existing = await db
      .select()
      .from(pesertaMuscabTable)
      .where(eq(pesertaMuscabTable.nia, nia))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: "NIA sudah terdaftar" });
      return;
    }

    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    const selfiePath = files?.["selfie"]?.[0]?.filename
      ? `/api/uploads/${files["selfie"][0].filename}`
      : null;
    const fotoKtaPath = files?.["fotoKta"]?.[0]?.filename
      ? `/api/uploads/${files["fotoKta"][0].filename}`
      : null;
    const buktiPath = files?.["buktiBayar"]?.[0]?.filename
      ? `/api/uploads/${files["buktiBayar"][0].filename}`
      : null;

    const [inserted] = await db
      .insert(pesertaMuscabTable)
      .values({
        nama,
        nia,
        alamat: alamat ?? null,
        hp,
        email,
        selfiePath,
        fotoKtaPath,
        buktiPath,
      })
      .returning();

    res.status(201).json(mapPeserta(inserted));
  }
);

export function mapPeserta(p: typeof pesertaMuscabTable.$inferSelect) {
  return {
    id: p.id,
    nama: p.nama,
    nia: p.nia,
    alamat: p.alamat,
    hp: p.hp,
    email: p.email,
    statusNia: p.statusNia,
    statusBayar: p.statusBayar,
    hadir: p.hadir,
    selfiePath: p.selfiePath,
    buktiPath: p.buktiPath,
    fotoKtaPath: p.fotoKtaPath,
    catatanAdmin: p.catatanAdmin,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export default router;
