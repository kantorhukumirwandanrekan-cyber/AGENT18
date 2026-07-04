import { Router } from "express";
import { db, suaraMuscabTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin, requireRole } from "../lib/adminAuth";
import {
  CreateSuaraBody,
  UpdateSuaraBody,
} from "@workspace/api-zod";

const router = Router();

function mapSuara(s: typeof suaraMuscabTable.$inferSelect) {
  return {
    id: s.id,
    posisi: s.posisi,
    nomorUrut: s.nomorUrut,
    namaCalon: s.namaCalon,
    jumlahSuara: s.jumlahSuara,
    updatedAt: s.updatedAt.toISOString(),
  };
}

// GET /api/hasil-pemilihan  — public, grouped by posisi
router.get("/hasil-pemilihan", async (_req, res) => {
  const rows = await db
    .select()
    .from(suaraMuscabTable)
    .orderBy(suaraMuscabTable.posisi, suaraMuscabTable.nomorUrut);

  const grouped: Record<string, typeof rows> = {};
  for (const row of rows) {
    if (!grouped[row.posisi]) grouped[row.posisi] = [];
    grouped[row.posisi].push(row);
  }

  const result = Object.entries(grouped).map(([posisi, calons]) => {
    const totalSuara = calons.reduce((sum, c) => sum + c.jumlahSuara, 0);
    return {
      posisi,
      totalSuara,
      calon: calons.map((c) => ({
        id: c.id,
        nomorUrut: c.nomorUrut,
        namaCalon: c.namaCalon,
        jumlahSuara: c.jumlahSuara,
        persen: totalSuara > 0 ? Math.round((c.jumlahSuara / totalSuara) * 100) : 0,
      })),
    };
  });

  res.json(result);
});

// GET /api/admin/suara — full_access only
router.get("/admin/suara", requireRole("full_access"), async (_req, res) => {
  const rows = await db
    .select()
    .from(suaraMuscabTable)
    .orderBy(suaraMuscabTable.posisi, suaraMuscabTable.nomorUrut);
  res.json(rows.map(mapSuara));
});

// POST /api/admin/suara — tambah calon baru
router.post("/admin/suara", requireRole("full_access"), async (req, res) => {
  const parsed = CreateSuaraBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data tidak valid", detail: parsed.error.issues });
    return;
  }

  const { posisi, nomorUrut, namaCalon, jumlahSuara } = parsed.data;

  const [inserted] = await db
    .insert(suaraMuscabTable)
    .values({
      posisi,
      nomorUrut,
      namaCalon,
      jumlahSuara: jumlahSuara ?? 0,
    })
    .returning();

  if (!inserted) {
    res.status(500).json({ error: "Gagal menyimpan data" });
    return;
  }

  res.status(201).json(mapSuara(inserted));
});

// PUT /api/admin/suara/:id — update suara / nama calon
router.put("/admin/suara/:id", requireRole("full_access"), async (req, res) => {
  const id = String(req.params["id"]);
  const parsed = UpdateSuaraBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data tidak valid" });
    return;
  }

  const { jumlahSuara, namaCalon } = parsed.data;

  const updatePayload: Partial<typeof suaraMuscabTable.$inferInsert> = {
    jumlahSuara,
    updatedAt: new Date(),
  };
  if (namaCalon !== undefined) updatePayload.namaCalon = namaCalon;

  const [updated] = await db
    .update(suaraMuscabTable)
    .set(updatePayload)
    .where(eq(suaraMuscabTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Data tidak ditemukan" });
    return;
  }

  res.json(mapSuara(updated));
});

// DELETE /api/admin/suara/:id
router.delete("/admin/suara/:id", requireRole("full_access"), async (req, res) => {
  const id = String(req.params["id"]);
  const [deleted] = await db
    .delete(suaraMuscabTable)
    .where(eq(suaraMuscabTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Data tidak ditemukan" });
    return;
  }

  res.json({ success: true });
});

export { router as suaraRouter };
export default router;
