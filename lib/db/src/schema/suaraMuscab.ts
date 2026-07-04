import { pgTable, text, integer, timestamp, unique } from "drizzle-orm/pg-core";

export const suaraMuscabTable = pgTable("suara_muscab", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  posisi: text("posisi").notNull(),        // e.g. "ketua_dpc", "sekretaris_cabang"
  nomorUrut: integer("nomor_urut").notNull(),
  namaCalon: text("nama_calon").notNull(),
  jumlahSuara: integer("jumlah_suara").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => [
  unique("suara_muscab_posisi_nomor_urut_unique").on(t.posisi, t.nomorUrut),
]);

export type SuaraMuscab = typeof suaraMuscabTable.$inferSelect;
