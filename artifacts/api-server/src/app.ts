import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";
import { ensureSeedAdmin } from "./lib/adminAuth";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Allow the Replit proxy domain(s) and localhost in dev.
// In production, REPLIT_DOMAINS lists the allowed origins (comma-separated).
const allowedOrigins: Set<string> = new Set(
  process.env["REPLIT_DOMAINS"]
    ? process.env["REPLIT_DOMAINS"].split(",").map((d) => `https://${d.trim()}`)
    : []
);
app.use(
  cors({
    credentials: true,
    origin: (origin, cb) => {
      // Allow requests with no origin (same-origin, curl, mobile apps)
      if (!origin) return cb(null, true);
      // Allow localhost in dev
      if (
        process.env["NODE_ENV"] !== "production" &&
        /^https?:\/\/localhost(:\d+)?$/.test(origin)
      )
        return cb(null, true);
      if (allowedOrigins.has(origin)) return cb(null, true);
      cb(new Error(`CORS: origin '${origin}' not allowed`));
    },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const sessionSecret = process.env["SESSION_SECRET"];
if (!sessionSecret) {
  throw new Error("SESSION_SECRET environment variable is required");
}

const isProd = process.env["NODE_ENV"] === "production";
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "strict" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  })
);

// Serve uploaded files
const uploadsDir = path.join(process.cwd(), "uploads");
app.use("/api/uploads", express.static(uploadsDir));

app.use("/api", router);

// Seed admin on startup
ensureSeedAdmin().catch((err) => {
  logger.error({ err }, "Failed to seed admin");
});

export default app;
