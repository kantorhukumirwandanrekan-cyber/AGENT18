import { Router } from "express";
import { db, pesertaMuscabTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";

const router = Router();

// GET /api/stats
router.get("/", async (_req, res) => {
  const [totalRow] = await db.select({ c: count() }).from(pesertaMuscabTable);
  const [terRow] = await db
    .select({ c: count() })
    .from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusBayar, "terverifikasi"));
  const [menuRow] = await db
    .select({ c: count() })
    .from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusBayar, "menunggu"));

  res.json({
    totalCalonPeserta: Number(totalRow?.c ?? 0),
    totalTerverifikasi: Number(terRow?.c ?? 0),
    totalMenunggu: Number(menuRow?.c ?? 0),
  });
});

export default router;
