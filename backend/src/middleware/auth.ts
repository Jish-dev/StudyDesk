import type { RequestHandler, Response, CookieOptions } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { User } from "../models/user.js";
import { HttpError } from "../utils/http.js";
const cookie = "studydesk_session";
const flags: CookieOptions = {
  httpOnly: true,
  secure: config.production,
  sameSite: "lax",
  path: "/api/v1",
};
const info = { issuer: "studydesk-api", audience: "studydesk-web" };
export function setSession(res: Response, id: string, version: number) {
  const token = jwt.sign({ version }, config.JWT_SECRET, {
    ...info,
    subject: id,
    expiresIn: "7d",
    algorithm: "HS256",
  });
  res.cookie(cookie, token, { ...flags, maxAge: 7 * 86400000 });
}
export function clearSession(res: Response) {
  res.clearCookie(cookie, flags);
}
export const requireUser: RequestHandler = async (req, res, next) => {
  let claims: jwt.JwtPayload | string;
  try {
    claims = jwt.verify(req.cookies?.[cookie] ?? "", config.JWT_SECRET, {
      ...info,
      algorithms: ["HS256"],
    });
  } catch {
    throw new HttpError(401, "Sign in to StudyDesk.");
  }
  if (
    typeof claims === "string" ||
    !claims.sub ||
    !Number.isSafeInteger(claims.version)
  )
    throw new HttpError(401, "Invalid session.");
  const account = await User.findOne({
    _id: claims.sub,
    tokenVersion: claims.version,
  }).lean();
  if (!account) throw new HttpError(401, "Session expired. Sign in again.");
  const requested = req.get("X-StudyDesk-User");
  if (requested && requested !== String(account._id))
    throw new HttpError(
      409,
      "Account changed in another tab. Reload to continue.",
    );
  res.locals.owner = String(account._id);
  res.locals.user = account;
  next();
};
