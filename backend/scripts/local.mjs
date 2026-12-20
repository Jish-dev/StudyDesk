import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import { MongoMemoryServer } from "mongodb-memory-server-core";
const directory = fileURLToPath(new URL("../", import.meta.url));
process.chdir(directory);
dotenv.config();
if (!process.env.JWT_SECRET)
  throw Error("Run npm run setup first, or configure backend/.env.");
if (process.env.NODE_ENV === "production")
  throw Error("Use the production entry point in backend instead.");
const seed = process.argv[2] === "seed";
let database;
if (!process.env.MONGODB_URI?.trim()) {
  const dbPath = path.resolve(".local-db");
  mkdirSync(dbPath, { recursive: true, mode: 0o700 });
  console.log(
    "Preparing local MongoDB. The first run downloads the MongoDB binary.",
  );
  database = await MongoMemoryServer.create({
    instance: {
      dbPath,
      dbName: "studydesk",
      storageEngine: "wiredTiger",
      ip: "127.0.0.1",
      args: process.platform === "win32" ? [] : ["--nounixsocket"],
    },
  });
  process.env.MONGODB_URI = database.getUri("studydesk");
}
const children = [];
let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children)
    if (child.exitCode === null) child.kill("SIGTERM");
  if (database) await database.stop({ doCleanup: false });
  process.exitCode = code;
}
function start(cwd, args, env) {
  const child = spawn(process.execPath, args, { cwd, env, stdio: "inherit" });
  children.push(child);
  child.once("error", (err) => {
    console.error(err.message);
    void stop(1);
  });
  child.once("exit", (code) => void stop(code || 0));
}
process.once("SIGINT", () => void stop(0));
process.once("SIGTERM", () => void stop(0));
start(
  directory,
  ["--import", "tsx", seed ? "src/scripts/seed.ts" : "src/server.ts"],
  process.env,
);
if (!seed) {
  const safe = { ...process.env };
  for (const key of [
    "JWT_SECRET",
    "MONGODB_URI",
    "SEED_USER_NAME",
    "SEED_USER_PASSWORD",
    "SEED_USER_EMAIL",
    "PORT",
  ])
    delete safe[key];
  start(
    path.resolve("../frontend"),
    ["node_modules/vite/bin/vite.js", "--port", "5175", "--strictPort"],
    safe,
  );
}
