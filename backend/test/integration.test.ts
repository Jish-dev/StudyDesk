import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import request from "supertest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { addDays, today } from "../src/services/plan.js";
let db: MongoMemoryServer, app: import("express").Express;
const secret = () => randomBytes(20).toString("hex");
const pass = secret(),
  pass2 = secret(),
  newPass = secret();
const credentials = (n: string, p: string) => ({
  name: n,
  email: n + "@example.test",
  password: p,
  start: "2027-01-04",
});
const first = credentials("Alpha", pass),
  second = credentials("Beta", pass2);
const prefix = "/api/v1";
let left: ReturnType<typeof request.agent>,
  right: ReturnType<typeof request.agent>,
  leftId: string,
  rightId: string;
const headers = { "X-StudyDesk": "1", Origin: "http://localhost:5175" };
const write = async (
  client: typeof left,
  method: "post" | "patch" | "delete" | "put",
  path: string,
  body: unknown,
  status = 200,
  extra: Record<string, string> = {},
) => {
  const response = await client[method](prefix + path)
    .set({ ...headers, ...extra })
    .send(body as object);
  assert.equal(
    response.status,
    status,
    method +
      " " +
      path +
      " returned " +
      response.status +
      " " +
      String(response.body.error || ""),
  );
  return response;
};
before(async () => {
  db = await MongoMemoryServer.create({
    instance: { args: ["--nounixsocket"] },
  });
  Object.assign(process.env, {
    MONGODB_URI: db.getUri("studydesk"),
    NODE_ENV: "test",
    JWT_SECRET: secret(),
    CLIENT_URL: "http://localhost:5175",
    TRUST_PROXY_HOPS: "0",
    OPEN_REGISTRATION: "true",
    SHARE_PAPERS: "false",
  });
  ({ app } = await import("../src/app.js"));
  const { connectDB } = await import("../src/config/database.js");
  await connectDB();
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
  left = request.agent(app);
  right = request.agent(app);
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});
test("Guarded API, fresh accounts, origin restrictions and case insensitive unique emails", async () => {
  await request(app)
    .get(prefix + "/health")
    .expect(200);
  await request(app)
    .get(prefix + "/workspace")
    .expect(401);
  await request(app)
    .post(prefix + "/auth/register")
    .send(first)
    .expect(403);
  await write(left, "post", "/auth/register", first, 403, {
    Origin: "https://untrusted.test",
  });
  const a = await write(left, "post", "/auth/register", first, 201),
    b = await write(right, "post", "/auth/register", second, 201);
  leftId = a.body.data.id;
  rightId = b.body.data.id;
  assert.notEqual(leftId, rightId);
  assert.ok(String(a.headers["set-cookie"]).includes("HttpOnly"));
  await write(
    right,
    "post",
    "/auth/register",
    { ...second, email: first.email.toUpperCase() },
    409,
  );
  await write(
    right,
    "post",
    "/auth/register",
    { ...first, email: "extra@example.test", paperAccess: true },
    400,
  );
  const profiles = await Promise.all([
    left.get(prefix + "/auth/me").expect(200),
    right.get(prefix + "/auth/me").expect(200),
  ]);
  assert.equal(profiles[0].body.data.name, "Alpha");
  assert.equal(profiles[1].body.data.name, "Beta");
  assert.equal(profiles[0].body.data.passwordHash, undefined);
  await right.get(prefix + "/papers/paper-01.pdf").expect(403);
});
test("Isolated workspaces, independent short-activity progress, backup validation and stale-tab guard", async () => {
  const {
    body: { data, revision },
  } = await left.get(prefix + "/workspace").expect(200);
  assert.equal(data.settings.name, "Alpha");
  assert.equal(data.settings.start, first.start);
  assert.equal(data.settings.end, addDays(first.start, 153));
  assert.equal(data.tasks.length, 1188);
  assert.equal(data.topics.length, 145);
  assert.equal(data.subjects.length, 18);
  assert.equal(
    data.tasks
      .filter((t: any) => t.date === first.start)
      .reduce((n: number, t: any) => n + t.duration, 0),
    270,
  );
  data.activity = { "1-78-മനയമ്മ": { attempts: 1, known: false } };
  const meta = { "If-Match": String(revision), "X-StudyDesk-User": leftId };
  await write(left, "put", "/workspace", data, 200, meta);
  await write(left, "put", "/workspace", data, 409, meta);
  await write(right, "put", "/workspace", data, 409, meta);
  const b = await right.get(prefix + "/workspace").expect(200);
  assert.equal(b.body.data.activity, undefined);
  assert.equal(b.body.data.settings.name, "Beta");
  const a = await left.get(prefix + "/backup").expect(200);
  assert.deepEqual(a.body.data.activity, data.activity);
  await write(left, "post", "/backup/validate", a.body.data);
  await write(
    left,
    "post",
    "/backup/validate",
    { ...data, activity: { card: { attempts: -1 } } },
    400,
  );
  await write(
    left,
    "post",
    "/backup/validate",
    { ...data, owner: rightId },
    400,
  );
  await write(left, "put", "/backup", a.body.data, 200, {
    ...meta,
    "If-Match": String(a.body.revision),
  });
  const summary = await left.get(prefix + "/progress").expect(200);
  assert.equal(summary.body.data.reviewCards, 1);
  assert.equal(summary.body.data.minutes, 0);
});
test("Create, read, filter, edit and delete across every record type without cross-account access", async () => {
  const date = first.start,
    base = { subject: "Kerala History", title: "Private test item" };
  const entries: Record<string, object> = {
    subjects: { name: "Private test item", ml: "ചരിത്രം" },
    topics: { ...base, status: "Learning" },
    tasks: { ...base, date, start: "08:00", end: "09:15" },
    notes: { ...base, content: "കേരളം" },
    "key-points": { ...base, content: "1741" },
    revisions: { ...base, date },
    "mock-tests": {
      ...base,
      date,
      type: "Full mock",
      total: 100,
      correct: 60,
      incorrect: 12,
      unattempted: 28,
      mark: 1,
      negative: 1 / 3,
      max: 100,
    },
    mistakes: { ...base, question: "Year?", correct: "1741" },
    "study-sessions": { date, subject: "Private test item", minutes: 12 },
  };
  for (const [key, record] of Object.entries(entries)) {
    const basePath = "/" + key;
    const r = await write(left, "post", basePath, record, 201);
    const path = basePath + "/" + r.body.data.id;
    const found = await left
      .get(prefix + basePath)
      .query({ q: "Private test item", limit: 1 })
      .expect(200);
    assert.equal(found.body.total, 1, key);
    await left.get(prefix + path).expect(200);
    await right.get(prefix + path).expect(404);
    await write(right, "patch", path, { title: "changed" }, 404);
    await write(right, "delete", path, {}, 404);
    const update =
      key === "subjects"
        ? { name: "Updated" }
        : key === "study-sessions"
          ? { minutes: 22 }
          : { title: "Updated" };
    const patched = await write(left, "patch", path, update);
    for (const [k, v] of Object.entries(update))
      assert.equal(patched.body.data[k], v);
    if (key === "mock-tests") {
      const summary = await left.get(prefix + "/progress").expect(200);
      assert.equal(summary.body.data.scores[0].net, 56);
      assert.equal(summary.body.data.scores[0].attempt, 72);
      await write(left, "patch", path, { incorrect: 50 }, 400);
    }
    await write(left, "delete", path, {});
    await left.get(prefix + path).expect(404);
  }
});
test("Topic revision dates, no duplicate schedules, links, task time, deletion and dashboard", async () => {
  const sub = (await write(left, "post", "/subjects", { name: "Extra" }, 201))
    .body.data;
  const topic = (
    await write(
      left,
      "post",
      "/topics",
      { subject: "Extra", title: "One" },
      201,
    )
  ).body.data;
  for (let i = 0; i < 2; i++)
    await write(left, "patch", "/topics/" + topic.id, { status: "Completed" });
  await write(left, "patch", "/subjects/" + sub.id, { name: "Renamed" });
  const revs = (await left.get(prefix + "/revisions").expect(200)).body.data;
  assert.deepEqual(
    revs.map((r: any) => r.date),
    [1, 3, 7, 15, 30].map((n) => addDays(today(), n)),
  );
  assert.ok(revs.every((r: any) => r.subject === "Renamed"));
  const task = (
    await write(
      left,
      "post",
      "/tasks",
      {
        title: "Hour",
        subject: "Renamed",
        date: first.start,
        start: "12:00",
        end: "13:00",
      },
      201,
    )
  ).body.data;
  await write(
    left,
    "post",
    "/study-sessions",
    { subject: "Renamed", task: task.id, date: first.start, minutes: 25 },
    201,
  );
  const summary = async () =>
    (await left.get(prefix + "/dashboard?from=" + first.start).expect(200)).body
      .data;
  assert.equal((await summary()).minutes, 25);
  assert.equal((await summary()).planned, 330);
  await write(left, "delete", "/subjects/" + sub.id, {});
  await left.get(prefix + "/topics/" + topic.id).expect(404);
  assert.equal((await left.get(prefix + "/revisions")).body.total, 0);
  await write(left, "delete", "/tasks/" + task.id, {});
  assert.equal((await summary()).minutes, 25);
  await write(left, "patch", "/settings", {
    name: "Private learner",
    intervals: [2, 4],
  });
  assert.deepEqual(
    (await left.get(prefix + "/settings")).body.data.intervals,
    [2, 4],
  );
  assert.equal((await right.get(prefix + "/settings")).body.data.name, "Beta");
});
test("Password change and logout invalidate old credentials and session cookies", async () => {
  await write(
    left,
    "post",
    "/auth/login",
    { email: first.email, password: "invalid" },
    401,
  );
  const session = await write(left, "post", "/auth/login", {
    email: first.email,
    password: pass,
  });
  const old = String(session.headers["set-cookie"][0]).split(";")[0];
  await write(left, "patch", "/auth/password", {
    current: pass,
    password: newPass,
  });
  await request(app)
    .get(prefix + "/auth/me")
    .set("Cookie", old)
    .expect(401);
  await write(
    left,
    "post",
    "/auth/login",
    { email: first.email, password: pass },
    401,
  );
  const fresh = await write(left, "post", "/auth/login", {
    email: first.email,
    password: newPass,
  });
  await write(left, "post", "/auth/logout", {});
  await request(app)
    .get(prefix + "/auth/me")
    .set("Cookie", String(fresh.headers["set-cookie"][0]).split(";")[0])
    .expect(401);
  await right.get(prefix + "/auth/me").expect(200);
});
test("Optional seed is repeatable and only the seeded user can open a restricted paper", async () => {
  const pwd = secret();
  const env = {
    ...process.env,
    SEED_USER_EMAIL: "seed@example.test",
    SEED_USER_PASSWORD: pwd,
    SEED_USER_NAME: "Owner",
  };
  const run = () =>
    promisify(execFile)(
      process.execPath,
      ["--import", "tsx", "src/scripts/seed.ts"],
      { env, timeout: 30000 },
    );
  await run();
  await run();
  const admin = request.agent(app);
  await write(admin, "post", "/auth/login", {
    email: env.SEED_USER_EMAIL,
    password: pwd,
  });
  await admin
    .get(prefix + "/papers/paper-01.pdf")
    .set("Range", "bytes=0-99")
    .expect(206);
  await right.get(prefix + "/papers/paper-01.pdf").expect(403);
});
