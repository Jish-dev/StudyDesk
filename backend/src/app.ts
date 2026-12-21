
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { createRequire } from "node:module";
import type { RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";

import { config } from "./config/env.js";
import { requireUser } from "./middleware/auth.js";

import {
  register,
  login,
  me,
  logout,
  changePassword,
} from "./controllers/auth.js";

import { workspaceRouter } from "./routes/workspace.js";
import { HttpError, onError } from "./utils/http.js";

// Helmet CommonJS compatibility
const require = createRequire(import.meta.url);
const helmet = require("helmet") as () => RequestHandler;

export const app = express();

app.disable("x-powered-by");
app.disable("etag");

if (config.TRUST_PROXY_HOPS) {
  app.set("trust proxy", config.TRUST_PROXY_HOPS);
}

// Security middleware
app.use(helmet());

app.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");

  const origin = req.get("origin");

  if (origin && origin !== config.origin) {
    throw new HttpError(403, "Origin denied.");
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    if (req.get("X-StudyDesk") !== "1") {
      throw new HttpError(403, "Missing application header.");
    }

    if (
      req.method !== "DELETE" &&
      req.headers["content-length"] !== "0" &&
      !req.is("application/json")
    ) {
      throw new HttpError(415, "Use JSON.");
    }
  }

  next();
});

// CORS
app.use(
  cors({
    origin: config.origin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "If-Match",
      "X-StudyDesk-User",
      "X-StudyDesk",
    ],
  }),
);

app.use(cookieParser());

// API router
const api = express.Router();

// Health check
api.get("/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    ok: connected,
  });
});

// Authentication options
api.get("/auth/options", (_req, res) => {
  res.json({
    register: config.OPEN_REGISTRATION === "true",
  });
});

// Login rate limiter
const guard = rateLimit({
  windowMs: 15 * 60000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many attempts. Try again in 15 minutes.",
  },
});

// Registration rate limiter
const createGuard = rateLimit({
  windowMs: 60 * 60000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Registration limit reached. Please try later.",
  },
});

// Authentication routes
api.use("/auth", express.json({ limit: "8kb" }));

api.post("/auth/register", createGuard, register);
api.post("/auth/login", guard, login);

// Protected routes
api.use(requireUser);

api.get("/auth/me", me);
api.post("/auth/logout", logout);
api.patch("/auth/password", guard, changePassword);

// Workspace routes
api.use(express.json({ limit: "8mb" }), workspaceRouter);

// Mount API
app.use("/api/v1", api);

// 404 handler
app.use((_req, _res, next) => {
  next(new HttpError(404, "Endpoint not found."));
});

// Error handler
app.use(onError);
