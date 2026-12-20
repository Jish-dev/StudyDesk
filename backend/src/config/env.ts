import "dotenv/config";
import { z } from "zod";
const envSchema = z.object({
  OPEN_REGISTRATION: z.enum(["true", "false"]).default("true"),
  SHARE_PAPERS: z.enum(["true", "false"]).default("false"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5050),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\//),
  JWT_SECRET: z.string().min(32),
  CLIENT_URL: z.string().url().default("http://localhost:5175"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
});
const check = envSchema.safeParse(process.env);
if (!check.success)
  throw Error(
    "Check backend environment values for " +
      Object.keys(check.error.flatten().fieldErrors).join(", "),
  );
export const config = {
  ...check.data,
  origin: new URL(check.data.CLIENT_URL).origin,
  production: check.data.NODE_ENV === "production",
};
if (config.production && !config.origin.startsWith("https://"))
  throw Error("Production CLIENT_URL requires https");
