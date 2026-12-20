import { z } from "zod";
import { diff } from "../services/plan.js";
export const id = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[\p{L}\p{M}\p{N}_ -]+$/u);
const date = z
  .string()
  .date()
  .regex(/^(19|20|21)\d{2}-/);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const title = z.string().trim().min(1).max(500);
const text = z.string().max(50000);
const small = z.string().max(1000);
const num = z.number().finite().nonnegative().max(1e8);
const count = num.int();
const common = { id, created: date.optional(), updated: date.optional() };
const activity = z.record(
  z
    .string()
    .max(240)
    .refine(
      (x) =>
        !/[.$\0]/.test(x) &&
        !["prototype", "__proto__", "constructor"].includes(x),
    ),
  z.object({ attempts: count.positive(), known: z.boolean() }),
);
const named = {
  ...common,
  title,
  subject: title,
  topic: small.optional(),
  source: small.optional(),
  remarks: text.optional(),
};
const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const slot = z
  .tuple([time, time, title, z.string().regex(/^\d+$/)])
  .refine(
    ([a, b, , n]) =>
      minutes(b) > minutes(a) && minutes(b) - minutes(a) === Number(n),
    "Check session times",
  );
export const settingsSchema = z
  .object({
    name: title.max(100),
    exam: title.max(150),
    expected: small.optional(),
    start: date,
    end: date,
    daily: count,
    weekly: count,
    cutoff: num,
    minimum: num,
    target: num,
    correct: num,
    negative: num,
    intervals: z
      .array(count.positive().max(3650))
      .min(1)
      .max(20)
      .refine((a) => new Set(a).size === a.length, "Intervals must be unique"),
    theme: z.enum(["Light", "Dark"]),
    weekday: z.array(slot).max(24),
    sunday: z.array(slot).max(24),
  })
  .strict()
  .refine(
    (o) => o.start <= o.end && diff(o.end, o.start) < 365,
    "Select a period of up to one year.",
  );
export const rows = {
  subjects: z
    .object({ ...common, name: title.max(150), ml: small.optional() })
    .strict(),
  topics: z
    .object({
      ...named,
      status: z.enum(["Not Started", "Learning", "Completed", "Revised"]),
      priority: small.optional(),
      difficulty: small.optional(),
      confidence: small.optional(),
      description: text.optional(),
      completed: date.or(z.literal("")).optional(),
    })
    .strict(),
  tasks: z
    .object({
      ...named,
      date,
      start: time,
      end: time,
      actual: count,
      duration: count,
      priority: small.optional(),
      description: text.optional(),
      status: z.enum([
        "Pending",
        "In Progress",
        "Completed",
        "Skipped",
        "Revised",
      ]),
      completed: date.or(z.literal("")).optional(),
    })
    .strict()
    .refine(
      (t) =>
        minutes(t.end) > minutes(t.start) &&
        t.duration === minutes(t.end) - minutes(t.start),
      "Check duration and times",
    ),
  notes: z
    .object({
      ...named,
      content: text.min(1),
      tags: small.optional(),
      pinned: z.boolean().optional(),
    })
    .strict(),
  points: z
    .object({
      ...named,
      content: text.min(1),
      cue: small.optional(),
      distractors: small.optional(),
      memorized: z.boolean().optional(),
      bookmarked: z.boolean().optional(),
      category: small.optional(),
      importance: small.optional(),
    })
    .strict(),
  revisions: z
    .object({
      ...named,
      topicId: id.optional(),
      date,
      status: z.enum(["Pending", "Completed"]),
      interval: count.optional(),
      confidence: small.optional(),
      completed: date.or(z.literal("")).optional(),
    })
    .strict(),
  mocks: z
    .object({
      ...named,
      date,
      type: small,
      total: count.positive(),
      correct: count,
      incorrect: count,
      unattempted: count,
      mark: num,
      negative: num,
      max: num.positive(),
      minutes: count.optional(),
    })
    .strict()
    .refine(
      (m) => m.total === m.correct + m.incorrect + m.unattempted,
      "Check the question counts",
    ),
  mistakes: z
    .object({
      ...named,
      question: text.min(1),
      answer: text.optional(),
      correct: text.optional(),
      explanation: text.optional(),
      category: small.optional(),
      status: z.enum(["Pending", "Reviewed", "Resolved"]),
    })
    .strict(),
  sessions: z
    .object({
      ...common,
      date,
      minutes: count.positive(),
      task: id.or(z.literal("")).optional(),
      subject: title,
    })
    .strict(),
};
const timer = z
  .object({
    id,
    subject: title,
    task: id.or(z.literal("")),
    started: z.number().int().positive(),
    elapsed: z.number().nonnegative(),
    running: z.boolean(),
  })
  .strict();
export const workspaceSchema = z
  .object({
    settings: settingsSchema,
    subjects: z.array(rows.subjects).max(300),
    topics: z.array(rows.topics).max(3000),
    tasks: z.array(rows.tasks).max(6000),
    notes: z.array(rows.notes).max(2000),
    points: z.array(rows.points).max(2000),
    revisions: z.array(rows.revisions).max(10000),
    mocks: z.array(rows.mocks).max(1000),
    mistakes: z.array(rows.mistakes).max(3000),
    sessions: z.array(rows.sessions).max(6000),
    activity: activity.optional(),
    timer: timer.nullable(),
  })
  .strict()
  .superRefine((s, ctx) => {
    const fail = (message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    for (const entry of Object.keys(rows) as (keyof typeof rows)[]) {
      const list = s[entry];
      if (new Set(list.map((r) => r.id)).size !== list.length)
        fail("Duplicate ID in " + entry);
    }
    const names = new Set(s.subjects.map((t) => t.name));
    if (names.size !== s.subjects.length) fail("Duplicate subject name");
    if (s.topics.some((t) => !names.has(t.subject)))
      fail("Unknown topic subject");
    const topics = new Set(s.topics.map((t) => t.id));
    if (s.revisions.some((r) => r.topicId && !topics.has(r.topicId)))
      fail("Unknown revision topic");
    const tasks = new Set(s.tasks.map((t) => t.id));
    if (
      s.sessions.some((t) => t.task && !tasks.has(t.task)) ||
      (s.timer?.task && !tasks.has(s.timer.task))
    )
      fail("Unknown session task");
    if (s.timer && s.sessions.some((t) => t.id === s.timer?.id))
      fail("Session already saved");
    if (Buffer.byteLength(JSON.stringify(s)) > 7500000)
      fail("Workspace is larger than 7.5 MB.");
  });
export type WorkspaceData = z.infer<typeof workspaceSchema>;
export type Section = keyof typeof rows;
