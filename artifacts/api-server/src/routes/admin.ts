import { Router } from "express";
import { db, pesertaMuscabTable, adminUsersTable } from "@workspace/db";
import { eq, count, and, ilike, or, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAdmin, requireRole } from "../lib/adminAuth";
import { mapPeserta } from "./peserta";
import {
  AdminLoginBody,
  UpdatePesertaBody,
  CreateAdminUserBody,
  ListPesertaQueryParams,
} from "@workspace/api-zod";
import {
  kirimVerifikasiPembayaran,
  kirimPembayaranDitolak,
  kirimKonfirmasiCheckIn,
} from "../lib/whatsapp";

const router = Router();

// POST /api/admin/login
router.post("/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data tidak valid" });
    return;
  }

  const { username, password } = parsed.data;
  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, username))
    .limit(1);

  if (!admin) {
    res.status(401).json({ error: "Username atau password salah" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Username atau password salah" });
    return;
  }

  req.session.adminId = admin.id;
  req.session.adminRole = admin.role;

  res.json({
    id: admin.id,
    username: admin.username,
    role: admin.role,
    createdAt: admin.createdAt.toISOString(),
  });
});

// POST /api/admin/logout
router.post("/logout", requireAdmin, (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// GET /api/admin/me
router.get("/me", requireAdmin, async (req, res) => {
  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.id, req.session.adminId!))
    .limit(1);

  if (!admin) {
    res.status(401).json({ error: "Sesi tidak valid" });
    return;
  }

  res.json({
    id: admin.id,
    username: admin.username,
    role: admin.role,
    createdAt: admin.createdAt.toISOString(),
  });
});

// GET /api/admin/stats
router.get("/stats", requireAdmin, async (_req, res) => {
  const [totalRow] = await db.select({ c: count() }).from(pesertaMuscabTable);
  const [terRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusBayar, "terverifikasi"));
  const [menuRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusBayar, "menunggu"));
  const [ditolakRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusBayar, "ditolak"));
  const [hadirRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.hadir, true));
  const [pendingRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusNia, "pending"));
  const [aktifRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusNia, "aktif"));
  const [tidakAktifRow] = await db.select({ c: count() }).from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.statusNia, "tidak_aktif"));

  res.json({
    total: Number(totalRow?.c ?? 0),
    terverifikasi: Number(terRow?.c ?? 0),
    menunggu: Number(menuRow?.c ?? 0),
    ditolak: Number(ditolakRow?.c ?? 0),
    hadir: Number(hadirRow?.c ?? 0),
    statusNia: {
      pending: Number(pendingRow?.c ?? 0),
      aktif: Number(aktifRow?.c ?? 0),
      tidak_aktif: Number(tidakAktifRow?.c ?? 0),
    },
  });
});

// GET /api/admin/peserta
router.get("/peserta", requireAdmin, async (req, res) => {
  const parsed = ListPesertaQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Parameter tidak valid" });
    return;
  }

  const { statusBayar, statusNia, search, hadir } = parsed.data as {
    statusBayar?: "menunggu" | "terverifikasi" | "ditolak";
    statusNia?: "pending" | "aktif" | "tidak_aktif";
    search?: string;
    hadir?: boolean;
  };

  const conditions = [];
  if (statusBayar) conditions.push(eq(pesertaMuscabTable.statusBayar, statusBayar));
  if (statusNia) conditions.push(eq(pesertaMuscabTable.statusNia, statusNia));
  if (hadir !== undefined) conditions.push(eq(pesertaMuscabTable.hadir, hadir));
  if (search) {
    conditions.push(
      or(
        ilike(pesertaMuscabTable.nama, `%${search}%`),
        ilike(pesertaMuscabTable.nia, `%${search}%`),
        ilike(pesertaMuscabTable.hp, `%${search}%`)
      )!
    );
  }

  const rows =
    conditions.length > 0
      ? await db.select().from(pesertaMuscabTable).where(and(...conditions))
      : await db.select().from(pesertaMuscabTable);

  res.json(rows.map(mapPeserta));
});

// GET /api/admin/peserta/:id
router.get("/peserta/:id", requireAdmin, async (req, res) => {
  const id = String(req.params["id"]);
  const [p] = await db
    .select()
    .from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.id, id))
    .limit(1);

  if (!p) {
    res.status(404).json({ error: "Peserta tidak ditemukan" });
    return;
  }

  res.json(mapPeserta(p));
});

// PATCH /api/admin/peserta/:id
router.patch(
  "/peserta/:id",
  requireRole("full_access", "registrasi", "keuangan"),
  async (req, res) => {
    const parsed = UpdatePesertaBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Data tidak valid" });
      return;
    }

    const role = req.session.adminRole;
    const data = parsed.data as Record<string, unknown>;

    // Enforce role access
    if (role === "registrasi") {
      const allowed = ["statusNia", "hadir", "nama", "nia", "alamat", "hp", "email", "catatanAdmin"];
      for (const key of Object.keys(data)) {
        if (!allowed.includes(key)) {
          res.status(403).json({ error: `Role registrasi tidak dapat mengubah ${key}` });
          return;
        }
      }
    }
    if (role === "keuangan") {
      const allowed = ["statusBayar", "catatanAdmin"];
      for (const key of Object.keys(data)) {
        if (!allowed.includes(key)) {
          res.status(403).json({ error: `Role keuangan tidak dapat mengubah ${key}` });
          return;
        }
      }
    }

    const pesertaId = String(req.params["id"]);
    const [before] = await db
      .select()
      .from(pesertaMuscabTable)
      .where(eq(pesertaMuscabTable.id, pesertaId))
      .limit(1);

    if (!before) {
      res.status(404).json({ error: "Peserta tidak ditemukan" });
      return;
    }

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (data["statusNia"] !== undefined) updateData["statusNia"] = data["statusNia"];
    if (data["statusBayar"] !== undefined) updateData["statusBayar"] = data["statusBayar"];
    if (data["hadir"] !== undefined) updateData["hadir"] = data["hadir"];
    if (data["catatanAdmin"] !== undefined) updateData["catatanAdmin"] = data["catatanAdmin"];
    if (data["nama"] !== undefined) updateData["nama"] = data["nama"];
    if (data["nia"] !== undefined) updateData["nia"] = data["nia"];
    if (data["alamat"] !== undefined) updateData["alamat"] = data["alamat"];
    if (data["hp"] !== undefined) updateData["hp"] = data["hp"];
    if (data["email"] !== undefined) updateData["email"] = data["email"];

    const [updated] = await db
      .update(pesertaMuscabTable)
      .set(updateData as Partial<typeof pesertaMuscabTable.$inferInsert>)
      .where(eq(pesertaMuscabTable.id, pesertaId))
      .returning();

    // WA Notifications
    if (data["statusBayar"] === "terverifikasi" && before.statusBayar !== "terverifikasi") {
      kirimVerifikasiPembayaran(updated.nama, updated.hp, updated.nia);
    }
    if (data["statusBayar"] === "ditolak" && before.statusBayar !== "ditolak") {
      kirimPembayaranDitolak(updated.nama, updated.hp, updated.nia, updated.catatanAdmin ?? "");
    }
    if (data["hadir"] === true && !before.hadir) {
      kirimKonfirmasiCheckIn(updated.nama, updated.hp);
    }

    res.json(mapPeserta(updated));
  }
);

// DELETE /api/admin/peserta/:id
router.delete("/peserta/:id", requireRole("full_access"), async (req, res) => {
  const delId = String(req.params["id"]);
  const [existing] = await db
    .select()
    .from(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.id, delId))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Peserta tidak ditemukan" });
    return;
  }

  await db
    .delete(pesertaMuscabTable)
    .where(eq(pesertaMuscabTable.id, delId));

  res.json({ success: true });
});

// GET /api/admin/users
router.get("/users", requireRole("full_access"), async (_req, res) => {
  const users = await db.select().from(adminUsersTable);
  res.json(
    users.map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
    }))
  );
});

// POST /api/admin/users
router.post("/users", requireRole("full_access"), async (req, res) => {
  const parsed = CreateAdminUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data tidak valid" });
    return;
  }

  const { username, password, role } = parsed.data as {
    username: string;
    password: string;
    role: "full_access" | "registrasi" | "keuangan" | "spectator";
  };

  const [existing] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, username))
    .limit(1);

  if (existing) {
    res.status(409).json({ error: "Username sudah ada" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [created] = await db
    .insert(adminUsersTable)
    .values({ username, passwordHash, role })
    .returning();

  res.status(201).json({
    id: created.id,
    username: created.username,
    role: created.role,
    createdAt: created.createdAt.toISOString(),
  });
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", requireRole("full_access"), async (req, res) => {
  await db
    .delete(adminUsersTable)
    .where(eq(adminUsersTable.id, String(req.params["id"])));
  res.json({ success: true });
});

export default router;
