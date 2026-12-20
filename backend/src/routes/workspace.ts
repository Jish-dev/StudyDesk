import { Router, type RequestHandler, type Response } from "express";
import { z } from "zod";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getWorkspace, persist } from "../services/repository.js";
import {
  settingsSchema,
  workspaceSchema,
  type Section,
  type WorkspaceData,
} from "../models/validation.js";
import { modify, stats } from "../services/study.js";
import { today } from "../services/plan.js";
import { config } from "../config/env.js";
import { HttpError } from "../utils/http.js";
export const workspaceRouter = Router();
const files = fileURLToPath(new URL("../../private/papers/", import.meta.url));
workspaceRouter.get("/papers/:name", (req, res) => {
  if (!res.locals.user.paperAccess && config.SHARE_PAPERS !== "true")
    throw new HttpError(403, "PDF access is restricted.");
  const name = req.params.name;
  if (!/^(syllabus|paper-(0[1-9]|1[0-3]))\.pdf$/.test(name))
    throw new HttpError(404, "Paper not found.");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.sendFile(path.join(files, name), { cacheControl: false });
});
const load: RequestHandler = async (req, res, next) => {
  const { owner, user } = res.locals;
  const document = await getWorkspace(owner, user.name, user.planStart);
  const version = req.get("If-Match");
  if (version !== undefined && version !== String(document.revision))
    throw new HttpError(
      409,
      "This account has newer edits. Export your changes, then reload.",
    );
  res.locals.doc = document;
  next();
};
workspaceRouter.use(load);
const read = (res: Response): { data: WorkspaceData; revision: number } =>
  res.locals.doc;
workspaceRouter.get(["/workspace", "/backup"], (_req, res) => {
  res.json(read(res));
});
workspaceRouter.post("/backup/validate", (req, res) => {
  workspaceSchema.parse(req.body);
  res.json({ ok: true });
});
workspaceRouter.put(["/workspace", "/backup"], async (req, res) => {
  if (!req.get("If-Match") || !req.get("X-StudyDesk-User"))
    throw new HttpError(428, "Include your account and workspace revision.");
  const revision = await persist(
    res.locals.owner,
    read(res).revision,
    req.body,
  );
  res.json({ ok: true, revision });
});
workspaceRouter.get("/settings", (_req, res) => {
  res.json({ data: read(res).data.settings });
});
workspaceRouter.patch("/settings", async (req, res) => {
  const { data, revision } = read(res);
  data.settings = settingsSchema.parse({
    ...data.settings,
    ...z.record(z.unknown()).parse(req.body),
  });
  const updated = await persist(res.locals.owner, revision, data);
  res.json({ data: data.settings, revision: updated });
});
workspaceRouter.get(["/dashboard", "/progress"], (req, res) => {
  const { data } = read(res);
  const isDaily = req.path === "/dashboard";
  const from = z
    .string()
    .date()
    .parse(req.query.from ?? (isDaily ? today() : data.settings.start));
  const to = z
    .string()
    .date()
    .parse(req.query.to ?? (isDaily ? from : data.settings.end));
  if (from > to) throw new HttpError(400, "Invalid date range.");
  res.json({ data: stats(data, from, to) });
});
const sections: Record<string, Section> = {
  subjects: "subjects",
  topics: "topics",
  tasks: "tasks",
  notes: "notes",
  "key-points": "points",
  revisions: "revisions",
  "mock-tests": "mocks",
  mistakes: "mistakes",
  "study-sessions": "sessions",
};
const filterSchema = z
  .object({
    q: z.string().max(250).optional(),
    subject: z.string().optional(),
    status: z.string().optional(),
    date: z.string().date().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(200).default(50),
  })
  .strict();
for (const [endpoint, section] of Object.entries(sections)) {
  const base = "/" + endpoint;
  workspaceRouter.get(base, (req, res) => {
    const { data, revision } = read(res);
    const { q, subject, status, date, page, limit } = filterSchema.parse(
      req.query,
    );
    const list = data[section].filter(
      (row) =>
        (!q || JSON.stringify(row).toLowerCase().includes(q.toLowerCase())) &&
        (!subject || ("subject" in row && row.subject === subject)) &&
        (!status || ("status" in row && row.status === status)) &&
        (!date || ("date" in row && row.date === date)),
    );
    res.json({
      data: list.slice((page - 1) * limit, page * limit),
      total: list.length,
      page,
      limit,
      revision,
    });
  });
  workspaceRouter.get(base + "/:id", (req, res) => {
    const { data, revision } = read(res),
      row = data[section].find((item) => item.id === req.params.id);
    if (!row) throw new HttpError(404, "Record not found.");
    res.json({ data: row, revision });
  });
  const save: RequestHandler = async (req, res) => {
    const { data, revision } = read(res);
    const row = modify(
      data,
      section,
      req.method,
      req.params.id as string | undefined,
      req.body,
    );
    const updated = await persist(res.locals.owner, revision, data);
    res
      .status(req.method === "POST" ? 201 : 200)
      .json({ data: row, revision: updated });
  };
  workspaceRouter.post(base, save);
  workspaceRouter.patch(base + "/:id", save);
  workspaceRouter.delete(base + "/:id", save);
}
