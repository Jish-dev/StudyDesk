import { z } from "zod";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/database.js";
import { User } from "../models/user.js";
import { email, password } from "../controllers/auth.js";
import { getWorkspace } from "../services/repository.js";
const details = z.object({
  SEED_USER_EMAIL: email,
  SEED_USER_PASSWORD: password,
  SEED_USER_NAME: z.string().trim().min(1).max(100),
});
try {
  const values = details.safeParse(process.env);
  if (!values.success)
    throw Error(
      "Provide all seed fields. Use a valid email and a password of 12+ characters, no more than 72 UTF-8 bytes.",
    );
  await connectDB();
  await User.init();
  let account = await User.findOne({ email: values.data.SEED_USER_EMAIL });
  if (!account) {
    account = await User.create({
      planStart: "2026-12-21",
      paperAccess: true,
      name: values.data.SEED_USER_NAME,
      email: values.data.SEED_USER_EMAIL,
      passwordHash: await bcrypt.hash(values.data.SEED_USER_PASSWORD, 12),
    });
    console.log("Personal account created.");
  } else console.log("Account exists. Its password and records are unchanged.");
  await getWorkspace(String(account._id), account.name, account.planStart);
  console.log("StudyDesk workspace ready.");
} catch (err) {
  console.error(
    err instanceof Error && err.message.startsWith("Provide all")
      ? err.message
      : "Could not initialize StudyDesk. Check your database connection and seed fields.",
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
