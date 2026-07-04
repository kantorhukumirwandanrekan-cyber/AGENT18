import type { Request, Response, NextFunction } from "express";
import { db, adminUsersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

declare module "express-session" {
  interface SessionData {
    adminId?: string;
    adminRole?: string;
  }
}

export async function ensureSeedAdmin() {
  const username = process.env["ADMIN_USERNAME"] || "admin";
  const password = process.env["ADMIN_PASSWORD"];

  if (!password) {
    // In production, refuse to boot without an explicit admin password.
    if (process.env["NODE_ENV"] === "production") {
      throw new Error(
        "ADMIN_PASSWORD environment variable is required in production"
      );
    }
    // In dev, warn loudly and skip seeding rather than using a hardcoded default.
    console.warn(
      "[WARN] ADMIN_PASSWORD not set — skipping admin seed. Set the env var to create the initial admin account."
    );
    return;
  }

  const existing = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, username))
    .limit(1);

  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.insert(adminUsersTable).values({
      username,
      passwordHash,
      role: "full_access",
    });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.adminId) {
    res.status(401).json({ error: "Belum login" });
    return;
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.adminId) {
      res.status(401).json({ error: "Belum login" });
      return;
    }
    if (!roles.includes(req.session.adminRole || "")) {
      res.status(403).json({ error: "Tidak punya akses" });
      return;
    }
    next();
  };
}
