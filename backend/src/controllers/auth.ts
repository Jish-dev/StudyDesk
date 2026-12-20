import { config } from "../config/env.js";
import { getWorkspace } from "../services/repository.js";
import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/user.js";
import { HttpError } from "../utils/http.js";
import { clearSession, setSession } from "../middleware/auth.js";
export const email = z.string().trim().email().max(254).toLowerCase();
export const password = z
  .string()
  .min(12)
  .refine((s) => Buffer.byteLength(s) <= 72, "Use up to 72 UTF-8 bytes.");
const input = z
  .string()
  .min(1)
  .max(72)
  .refine((s) => Buffer.byteLength(s) <= 72);
export const login: RequestHandler = async (req, res) => {
  const body = z.object({ email, password: input }).strict().parse(req.body);
  const user = await User.findOne({ email: body.email }).select(
    "+passwordHash",
  );
  if (
    !user ||
    !(await bcrypt.compare(body.password, user.passwordHash)) ||
    user.email !== body.email
  )
    throw new HttpError(401, "Check your email and password.");
  setSession(res, String(user._id), user.tokenVersion);
  res.json({ data: profile(user) });
};
export const me: RequestHandler = (_req, res) => {
  res.json({ data: profile(res.locals.user) });
};
export const logout: RequestHandler = async (_req, res) => {
  await User.updateOne(
    { _id: res.locals.owner, tokenVersion: res.locals.user.tokenVersion },
    { $inc: { tokenVersion: 1 } },
  );
  clearSession(res);
  res.json({ ok: true });
};
export const changePassword: RequestHandler = async (req, res) => {
  const body = z.object({ current: input, password }).strict().parse(req.body);
  const user = await User.findOne({
    _id: res.locals.owner,
    tokenVersion: res.locals.user.tokenVersion,
  }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(body.current, user.passwordHash)))
    throw new HttpError(403, "Incorrect current password.");
  if (body.current === body.password)
    throw new HttpError(400, "Use a different new password.");
  const passwordHash = await bcrypt.hash(body.password, 12);
  const result = await User.findOneAndUpdate(
    { _id: user._id, tokenVersion: user.tokenVersion },
    { $set: { passwordHash }, $inc: { tokenVersion: 1 } },
    { new: true },
  );
  if (!result) throw new HttpError(409, "Please sign in again.");
  setSession(res, String(result._id), result.tokenVersion);
  res.json({ ok: true });
};
function profile(account: {
  _id: unknown;
  email: string;
  name: string;
  paperAccess: boolean;
}) {
  return {
    id: String(account._id),
    email: account.email,
    name: account.name,
    papers: account.paperAccess || config.SHARE_PAPERS === "true",
  };
}
export const register: RequestHandler = async (req, res) => {
  if (config.OPEN_REGISTRATION !== "true")
    throw new HttpError(403, "New registrations are closed.");
  const body = z
    .object({
      name: z.string().trim().min(1).max(100),
      email,
      password,
      start: z
        .string()
        .date()
        .min(10)
        .regex(/^(19|20)\d\d-/),
    })
    .strict()
    .parse(req.body);
  const account = await User.create({
    email: body.email,
    name: body.name,
    passwordHash: await bcrypt.hash(body.password, 12),
    planStart: body.start,
  });
  await getWorkspace(String(account._id), account.name, account.planStart);
  setSession(res, String(account._id), account.tokenVersion);
  res.status(201).json({ data: profile(account) });
};
