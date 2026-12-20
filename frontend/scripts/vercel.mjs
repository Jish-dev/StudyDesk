import { writeFileSync } from "node:fs";
const value = process.argv[2];
if (!value) throw Error("Provide the HTTPS origin of your deployed API.");
const target = new URL(value);
if (
  target.protocol !== "https:" ||
  target.username ||
  target.password ||
  target.pathname !== "/" ||
  target.search ||
  target.hash
)
  throw Error("Use only the server origin with https and no path.");
const rewrites = [
  { source: "/api/:path*", destination: target.origin + "/api/:path*" },
  { source: "/(.*)", destination: "/index.html" },
];
writeFileSync(
  new URL("../vercel.json", import.meta.url),
  JSON.stringify({ rewrites }, null, 2) + "\n",
);
console.log(
  "Frontend routing configured. Set VITE_API_URL=/api/v1 and deploy frontend/.",
);
