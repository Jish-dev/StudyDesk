import { randomBytes } from "node:crypto";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13))
  throw Error("Use Node 22.13+ or Node 24.");
for (const folder of ["backend", "frontend"]) {
  console.log("Installing " + folder + " dependencies…");
  const result = spawnSync(
    process.execPath,
    [process.env.npm_execpath, "ci", "--no-audit", "--no-fund"],
    { cwd: folder, stdio: "inherit" },
  );
  if (result.status !== 0) process.exit(result.status || 1);
  const file = folder + "/.env";
  if (!existsSync(file)) {
    let example = readFileSync(file + ".example", "utf8");
    if (folder === "backend")
      example = example
        .replace(
          /^JWT_SECRET=.*$/m,
          "JWT_SECRET=" + randomBytes(48).toString("hex"),
        )
        .replace(/^MONGODB_URI=.*$/m, "MONGODB_URI=");
    writeFileSync(file, example, { flag: "wx", mode: 0o600 });
  }
}
console.log("Setup complete. Run npm run dev from this directory.");
