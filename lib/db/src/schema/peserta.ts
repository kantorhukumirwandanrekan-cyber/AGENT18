import { pgTable, text, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const statusNiaEnum = pgEnum("status_nia", ["pending", "aktif", "tidak_aktif"]);
export const statusBayarEnum = pgEnum("status_bayar", ["menunggu", "terverifikasi", "ditolak"]);

export const pesertaMuscabTable = pgTable("peserta_muscab", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  nama: text("nama").notNull(),
  nia: text("nia").notNull().unique(),
  alamat: text("alamat"),
  hp: text("hp").notNull(),
  email: text("email").notNull(),
  statusNia: statusNiaEnum("status_nia").notNull().default("pending"),
  statusBayar: statusBayarEnum("status_bayar").notNull().default("menunggu"),
  hadir: boolean("hadir").notNull().default(false),
  selfiePath: text("selfie_path"),
  buktiPath: text("bukti_path"),
  fotoKtaPath: text("foto_kta_path"),
  catatanAdmin: text("catatan_admin"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPesertaSchema = createInsertSchema(pesertaMuscabTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  statusNia: true,
  statusBayar: true,
  hadir: true,
});

export type InsertPeserta = z.infer<typeof insertPesertaSchema>;
export type Peserta = typeof pesertaMuscabTable.$inferSelect;
