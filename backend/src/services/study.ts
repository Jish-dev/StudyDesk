import { randomUUID } from "node:crypto";
import { z } from "zod";
import { addDays, diff, today, phase } from "./plan.js";
import {
  rows,
  type Section,
  type WorkspaceData,
} from "../models/validation.js";
import { HttpError } from "../utils/http.js";

type RecordRow = { id: string; [key: string]: unknown };
const done = (x: { status: string }) =>
  x.status === "Completed" || x.status === "Revised";
const percent = (a: number, b: number) =>
  b ? Math.round((a * 1000) / b) / 10 : 0;
const minutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export function score(m: WorkspaceData["mocks"][number]) {
  const net =
    Math.round((m.correct * m.mark - m.incorrect * m.negative) * 100) / 100;
  return {
    net,
    accuracy: percent(m.correct, m.correct + m.incorrect),
    attempt: percent(m.correct + m.incorrect, m.total),
    normalized: percent(net, m.max),
  };
}
export function stats(data: WorkspaceData, from: string, to: string) {
  const inRange = (t: { date: string }) => t.date >= from && t.date <= to;
  const tasks = data.tasks.filter(inRange);
  const reviews = data.revisions.filter(inRange);
  const scores = data.mocks
    .filter(inRange)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((m) => ({ id: m.id, ...score(m) }));
  const study: Record<string, number> = {};
  for (const t of tasks) study[t.date] = (study[t.date] || 0) + t.actual;
  for (const session of data.sessions.filter(inRange))
    if (!session.task)
      study[session.date] = (study[session.date] || 0) + session.minutes;
  const total = Object.values(study).reduce((v, n) => v + n, 0);
  const now = today(),
    day = diff(now, data.settings.start) + 1;
  const recorded = new Set([
    ...data.tasks.filter((t) => t.actual > 0).map((t) => t.date),
    ...data.sessions.filter((s) => !s.task).map((s) => s.date),
  ]);
  let streak = 0;
  for (
    let i = recorded.has(now) ? now : addDays(now, -1);
    recorded.has(i);
    i = addDays(i, -1)
  )
    streak++;
  return {
    from,
    to,
    phase: phase(now, data.settings.start, data.settings.end),
    day: Math.max(
      0,
      Math.min(day, diff(data.settings.end, data.settings.start) + 1),
    ),
    remaining: Math.max(
      0,
      diff(
        data.settings.end,
        now < data.settings.start ? data.settings.start : now,
      ) + 1,
    ),
    study,
    minutes: total,
    planned: tasks.reduce((v, t) => v + t.duration, 0),
    taskCount: tasks.length,
    completion: percent(tasks.filter(done).length, tasks.length),
    syllabus: percent(data.topics.filter(done).length, data.topics.length),
    subjects: data.subjects.map((s) => {
      const list = data.topics.filter((t) => t.subject === s.name);
      return {
        subject: s.name,
        completion: percent(list.filter(done).length, list.length),
      };
    }),
    revision: percent(reviews.filter(done).length, reviews.length),
    backlog: tasks.filter(
      (t) => !done(t) && t.date < now && t.status !== "Skipped",
    ).length,
    streak,
    scores,
    best: scores.length ? Math.max(...scores.map((s) => s.normalized)) : null,
    average: scores.length
      ? Math.round(
          (scores.reduce((v, s) => v + s.normalized, 0) * 10) / scores.length,
        ) / 10
      : null,
    reviewCards: Object.values(data.activity || {}).filter((c) => !c.known)
      .length,
  };
}
function updateLinks(
  data: WorkspaceData,
  section: Section,
  before: RecordRow,
  after?: RecordRow,
) {
  if (section === "subjects") {
    const prev = before.name,
      name = String(after?.name || "General");
    if (!after) {
      const linked = new Set(
        data.topics.filter((t) => t.subject === prev).map((t) => t.id),
      );
      data.topics = data.topics.filter((t) => !linked.has(t.id));
      data.revisions = data.revisions.filter(
        (t) => !t.topicId || !linked.has(t.topicId),
      );
    }
    for (const group of [
      data.topics,
      data.tasks,
      data.notes,
      data.points,
      data.revisions,
      data.mocks,
      data.mistakes,
      data.sessions,
    ]) {
      for (const row of group) if (row.subject === prev) row.subject = name;
    }
    if (data.timer && data.timer.subject === prev) data.timer.subject = name;
  }
  if (section === "topics") {
    if (!after)
      data.revisions = data.revisions.filter((t) => t.topicId !== before.id);
    else
      for (const r of data.revisions)
        if (r.topicId === before.id) {
          r.title = String(after.title);
          r.subject = String(after.subject);
        }
  }
  if (section === "tasks" && !after) {
    for (const row of data.sessions) if (row.task === before.id) row.task = "";
    if (data.timer?.task === before.id) data.timer.task = "";
  }
  if (!after && data.activity && ["points", "mistakes"].includes(section))
    delete data.activity[
      (section === "points" ? "point-" : "mistake-") + before.id
    ];
}
export function modify(
  data: WorkspaceData,
  section: Section,
  method: string,
  id: string | undefined,
  body: unknown,
) {
  const list: RecordRow[] = data[section];
  const index = list.findIndex((r) => r.id === id);
  const before = list[index];
  if (method !== "POST" && !before)
    throw new HttpError(404, "Record not found.");
  if (method === "DELETE") {
    list.splice(index, 1);
    updateLinks(data, section, before);
    if (section === "sessions" && before.task) {
      const linked = data.tasks.find((t) => t.id === before.task);
      if (linked)
        linked.actual = Math.max(0, linked.actual - Number(before.minutes));
    }
    return { id };
  }
  const input = z.record(z.unknown()).parse(body);
  if (
    Object.hasOwn(input, "owner") ||
    Object.hasOwn(input, "id") ||
    Object.hasOwn(input, "_id")
  )
    throw new HttpError(400, "Identity fields are assigned by the server.");
  const raw: RecordRow = {
    ...before,
    ...input,
    id: before?.id || randomUUID(),
    created: before?.created || today(),
    updated: today(),
  };
  if (
    section === "tasks" &&
    typeof raw.start === "string" &&
    typeof raw.end === "string"
  ) {
    raw.duration = minutes(raw.end) - minutes(raw.start);
    raw.actual ??= 0;
    raw.status ??= "Pending";
    raw.completed =
      raw.status === "Completed" ? before?.completed || today() : "";
  }
  if (section === "topics") {
    raw.status ??= "Not Started";
    if (
      (raw.status === "Completed" || raw.status === "Revised") &&
      !before?.completed
    ) {
      raw.completed = today();
      for (const interval of data.settings.intervals)
        data.revisions.push({
          id: randomUUID(),
          subject: String(raw.subject),
          topicId: raw.id,
          title: String(raw.title),
          interval,
          date: addDays(today(), interval),
          status: "Pending",
          confidence: "Not rated",
          remarks: "",
        });
    }
  }
  if (section === "revisions" || section === "mistakes")
    raw.status ??= "Pending";
  const row = rows[section].parse(raw) as RecordRow;
  if (index >= 0) {
    list[index] = row;
    updateLinks(data, section, before, row);
  } else list.push(row);
  if (section === "sessions") {
    for (const task of data.tasks) {
      if (before?.task === task.id)
        task.actual = Math.max(0, task.actual - Number(before.minutes));
      if (row.task === task.id) task.actual += Number(row.minutes);
    }
  }
  return row;
}
