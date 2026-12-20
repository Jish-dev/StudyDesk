"use client";
import { useLocation, useNavigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AccountSettings, PaperLink, useAccount } from "./components/account";
import { Practice, ImportPoints, type Draft } from "./components/practice";
import { StudyGuide } from "./components/study-guide";
import { api, message } from "./services/api";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ActivitiesPanel, QuickStart, type Launch } from "./activities-panel";
import {
  afterRound,
  fromNotes,
  cards,
  validHistory,
  subjectFor,
  type History,
  type Result,
} from "./activities";
import {
  Layers,
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  NotebookPen,
  Bookmark,
  RefreshCcw,
  ClipboardCheck,
  TriangleAlert,
  ChartNoAxesCombined,
  Settings,
  FolderOpen,
  Plus,
  Clock,
  ChevronLeft,
  ChevronRight,
  Search,
  Menu,
  X,
  Check,
  Play,
  Pause,
  StopCircle,
  Pencil,
  Trash2,
  Copy,
  Download,
  Target,
  FileText,
  ArrowUpRight,
  Calendar,
  CircleHelp,
} from "lucide-react";
import {
  State,
  Row,
  initial,
  buildPlan,
  today,
  addDays,
  diff,
  phase,
  stages,
  uid,
  niceDate,
  paperData,
  weights,
} from "./data";
const StudyChart = lazy(() =>
  import("./components/study-chart").then((m) => ({ default: m.StudyChart })),
);
type Tab =
  | "Overview"
  | "Activities"
  | "Study Planner"
  | "Subjects"
  | "Quick Notes"
  | "Key Points"
  | "Revision"
  | "Mock Tests"
  | "Mistake Book"
  | "Progress"
  | "Resources"
  | "Settings";
const nav: [Tab, any][] = [
  ["Overview", LayoutDashboard],
  ["Activities", Layers],
  ["Study Planner", CalendarDays],
  ["Subjects", BookOpen],
  ["Quick Notes", NotebookPen],
  ["Key Points", Bookmark],
  ["Revision", RefreshCcw],
  ["Mock Tests", ClipboardCheck],
  ["Mistake Book", TriangleAlert],
  ["Progress", ChartNoAxesCombined],
  ["Resources", FolderOpen],
  ["Settings", Settings],
];
type Collection =
  | "tasks"
  | "topics"
  | "subjects"
  | "notes"
  | "points"
  | "revisions"
  | "mocks"
  | "mistakes";
type Field = {
  key: string;
  label: string;
  type?: string;
  options?: string[];
  required?: boolean;
};
const opt = (key: string, label: string, options: string[]): Field => ({
  key,
  label,
  options,
});
const f = (
  key: string,
  label: string,
  type = "text",
  required = false,
): Field => ({ key, label, type, required });
const completed = (t: Row) =>
  t.status === "Completed" || t.status === "Revised";
const percent = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const hm = (m: number) =>
  m >= 60
    ? Math.floor(m / 60) + "h " + (m % 60 ? (m % 60) + "m" : "")
    : m + "m";
const n = (v: any) => Number(v) || 0;
const score = (r: Row) =>
  Math.round(
    (n(r.correct) * n(r.mark) - n(r.incorrect) * n(r.negative)) * 100,
  ) / 100;
const normalized = (r: Row) =>
  n(r.max) ? Math.round((score(r) / n(r.max)) * 1000) / 10 : 0;
const label = (s: string) => s.toLowerCase().replaceAll(" ", "-");
function Bar({ value }: { value: number }) {
  return (
    <div className="bar">
      <span style={{ width: Math.min(100, Math.max(0, value)) + "%" }} />
    </div>
  );
}
function Badge({ children }: { children: React.ReactNode }) {
  return <span className={"badge " + label(String(children))}>{children}</span>;
}
function Empty({
  title,
  desc,
  action,
}: {
  title: string;
  desc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <BookOpen size={23} />
      </div>
      <strong>{title}</strong>
      {desc && <p>{desc}</p>}
      {action}
    </div>
  );
}
function Button({
  children,
  onClick,
  kind = "secondary",
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: string;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} className={"button " + kind} onClick={onClick}>
      {children}
    </button>
  );
}
function IconButton({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className="icon-button"
      title={title}
      aria-label={title}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function safeTextMarkdown(t: string) {
  return t.split("\n").map((line, i) => (
    <div key={i} className={line.startsWith("#") ? "md-heading" : ""}>
      {line
        .replace(/^#+\s/, "")
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, j) =>
          part.startsWith("**") ? (
            <b key={j}>{part.slice(2, -2)}</b>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          ),
        )}
    </div>
  ));
}
export default function StudyDesk() {
  const { user, signOut } = useAccount();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tab =
    nav.find(([title]) => "/" + label(title) === pathname)?.[0] || "Overview";
  const revision = useRef(0);
  const [data, setData] = useState<State>(() => initial(user.name)),
    [ready, setReady] = useState(false),
    [saveState, setSaveState] = useState("Loading"),
    [drawer, setDrawer] = useState(false),
    [date, setDate] = useState("2026-12-21"),
    [query, setQuery] = useState(""),
    [subjectFilter, setSubjectFilter] = useState("All subjects"),
    [statusFilter, setStatusFilter] = useState("All"),
    [view, setView] = useState("Daily"),
    [subject, setSubject] = useState(""),
    [myToday, setMyToday] = useState("2026-12-20"),
    [modal, setModal] = useState<{
      kind: Collection;
      row: Row;
      title: string;
    } | null>(null),
    [toast, setToast] = useState(""),
    [now, setNow] = useState(Date.now()),
    [timerOpen, setTimerOpen] = useState(false),
    [rangeStart, setRangeStart] = useState("2026-12-21"),
    [rangeEnd, setRangeEnd] = useState("2027-05-23"),
    [settingsDraft, setSettingsDraft] = useState<Record<string, any> | null>(
      null,
    );
  const [paperDraft, setPaperDraft] = useState<Draft | null>(null);
  const [mockLog, setMockLog] = useState(false);
  const [failed, setFailed] = useState("");
  const [launch, setLaunch] = useState<Launch>({});
  const [practice, setPractice] = useState<History>({});
  const saveQueue = useRef(Promise.resolve());
  const dataRef = useRef(data);
  dataRef.current = data;
  const timerSubject = useRef<HTMLSelectElement>(null);
  const timerTask = useRef<HTMLSelectElement>(null);
  const initRef = useRef(false);
  useEffect(() => {
    const d = today();
    setMyToday(d);
    let active = true;
    api
      .get<{ data: State; revision: number }>("/workspace")
      .then(({ data: response }) => {
        if (!active) return;
        revision.current = response.revision;
        setData(response.data);
        const { start, end } = response.data.settings;
        setDate(d < start ? start : d > end ? end : d);
        setRangeStart(start);
        setRangeEnd(end);
        setSaveState("Saved");
        setReady(true);
      })
      .catch((e) => {
        if (active) {
          setFailed(message(e));
          setSaveState("Load failed");
          setReady(false);
        }
      });
    const timer = setInterval(() => {
      if (dataRef.current.timer?.running) setNow(Date.now());
    }, 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (!initRef.current) {
      initRef.current = true;
      return;
    }
    setSaveState("Saving…");
    const t = setTimeout(() => {
      saveQueue.current = saveQueue.current.then(async () => {
        try {
          const { data: reply } = await api.put<{ revision: number }>(
            "/workspace",
            data,
            {
              headers: {
                "If-Match": String(revision.current),
                "X-StudyDesk-User": user.id,
              },
            },
          );
          revision.current = reply.revision;
          if (dataRef.current === data) {
            setFailed("");
            setSaveState("Saved");
          }
        } catch (e) {
          if (dataRef.current === data) {
            setFailed(message(e));
            setSaveState("Save failed");
          }
        }
      });
    }, 350);
    return () => clearTimeout(t);
  }, [data, ready, user.id]);
  useEffect(() => {
    if (saveState !== "Saving…" && !failed) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saveState, failed]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2800);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    document.documentElement.dataset.theme =
      data.settings.theme === "Dark" ? "dark" : "light";
  }, [data.settings.theme]);
  const settings = data.settings,
    subjects = data.subjects.map((x) => x.name),
    totalDays = diff(settings.end, settings.start) + 1,
    day = Math.max(0, Math.min(totalDays, diff(myToday, settings.start) + 1)),
    remaining = Math.max(
      0,
      diff(settings.end, myToday < settings.start ? settings.start : myToday) +
        1,
    ),
    todayTasks = data.tasks.filter((t) => t.date === date),
    activePhase = phase(date, settings.start, settings.end);
  const syllabusPct = percent(
    data.topics.filter(completed).length,
    data.topics.length,
  );
  const actual = (tasks: Row[]) =>
    tasks.reduce((sum, t) => sum + n(t.actual), 0);
  const sessionsFor = (d: string) =>
    data.sessions
      .filter((s) => s.date === d && !s.task)
      .reduce((sum, s) => sum + n(s.minutes), 0);
  const dayActual = (d: string) =>
    actual(data.tasks.filter((t) => t.date === d)) + sessionsFor(d);
  const done = todayTasks.filter(completed).length,
    dayTotal = todayTasks.reduce((sum, t) => sum + n(t.duration), 0),
    dayTime = dayActual(date);
  const sortedMocks = [...data.mocks]
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  const due = data.revisions
    .filter((r) => r.status !== "Completed" && r.date <= myToday)
    .sort((a, b) => a.date.localeCompare(b.date));
  const totalTime =
    actual(data.tasks) +
    data.sessions.filter((s) => !s.task).reduce((a, b) => a + n(b.minutes), 0);
  const studyDates = new Set([
    ...data.tasks.filter((t) => n(t.actual) > 0).map((t) => t.date),
    ...data.sessions.filter((t) => n(t.minutes) > 0).map((t) => t.date),
  ]);
  let streak = 0,
    longest = 0,
    run = 0,
    prev = "";
  for (const d of [...studyDates].sort()) {
    run = prev && diff(d, prev) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  let check = studyDates.has(myToday) ? myToday : addDays(myToday, -1);
  while (studyDates.has(check)) {
    streak++;
    check = addDays(check, -1);
  }
  const changeTab = (t: Tab, selection: Launch = {}) => {
    if (t === "Activities") setLaunch(selection);
    navigate(t === "Overview" ? "/" : "/" + label(t));
    setDrawer(false);
    setQuery("");
    setSubjectFilter("All subjects");
    setStatusFilter("All");
    setSubject("");
    if (t === "Settings") setSettingsDraft({ ...data.settings });
    window.scrollTo({ top: 0 });
  };
  const update = (fn: (state: State) => State) => {
    if (!ready) {
      setToast("Sign in and load your workspace first.");
      return;
    }
    setData(fn);
  };
  const history = ready ? data.activity || {} : practice;
  const record = (items: Result[]) => {
    if (!ready) {
      setPractice((s) => afterRound(s, items));
      return;
    }
    update((s) => ({ ...s, activity: afterRound(s.activity || {}, items) }));
  };
  const quickStudy = () => (
    <QuickStart
      launch={(item) => changeTab("Activities", item)}
      review={
        [...cards, ...fromNotes(data.points, data.mistakes)].filter(
          (c) => history[c.id]?.known === false,
        ).length
      }
    />
  );
  const remove = (kind: Collection, row: Row) => {
    if (!confirm("Delete " + (row.title || row.name || "this record") + "?"))
      return;
    update((s) => {
      let next = { ...s, [kind]: s[kind].filter((x) => x.id !== row.id) };
      if (kind === "subjects") {
        const removed = s.topics
          .filter((t) => t.subject === row.name)
          .map((t) => t.id);
        next = {
          ...next,
          topics: s.topics.filter((t) => t.subject !== row.name),
          revisions: s.revisions.filter((r) => !removed.includes(r.topicId)),
          tasks: s.tasks.map((t) =>
            t.subject === row.name ? { ...t, subject: "General" } : t,
          ),
          notes: s.notes.map((t) =>
            t.subject === row.name ? { ...t, subject: "General" } : t,
          ),
          points: s.points.map((t) =>
            t.subject === row.name ? { ...t, subject: "General" } : t,
          ),
          mistakes: s.mistakes.map((t) =>
            t.subject === row.name ? { ...t, subject: "General" } : t,
          ),
          mocks: s.mocks.map((t) =>
            t.subject === row.name ? { ...t, subject: "General" } : t,
          ),
        };
      }
      if (kind === "subjects") {
        next.revisions = next.revisions.map((r) =>
          r.subject === row.name ? { ...r, subject: "General" } : r,
        );
        next.sessions = next.sessions.map((r) =>
          r.subject === row.name ? { ...r, subject: "General" } : r,
        );
        if (next.timer?.subject === row.name)
          next.timer = { ...next.timer, subject: "General" };
      }
      if (kind === "tasks") {
        next.sessions = next.sessions.map((r) =>
          r.task === row.id ? { ...r, task: "" } : r,
        );
        if (next.timer?.task === row.id)
          next.timer = { ...next.timer, task: "" };
      }
      if ((kind === "points" || kind === "mistakes") && next.activity) {
        next.activity = { ...next.activity };
        delete next.activity[
          (kind === "points" ? "point-" : "mistake-") + row.id
        ];
      }
      if (kind === "topics")
        next.revisions = s.revisions.filter((r) => r.topicId !== row.id);
      return next;
    });
    setToast("Deleted");
  };
  function completeTopic(s: State, row: Row): State {
    const previous = s.topics.find((t) => t.id === row.id);
    let revisions = s.revisions.map((r) =>
      r.topicId === row.id
        ? { ...r, title: row.title, subject: row.subject }
        : r,
    );
    if (completed(row) && !previous?.completed) {
      const d = myToday;
      row = { ...row, completed: d };
      revisions = [
        ...revisions,
        ...settings.intervals.map((interval: number) => ({
          id: uid(),
          topicId: row.id,
          title: row.title,
          subject: row.subject,
          date: addDays(d, interval),
          interval,
          status: "Pending",
          confidence: "Not rated",
          remarks: "",
        })),
      ];
    }
    return {
      ...s,
      topics: s.topics.some((t) => t.id === row.id)
        ? s.topics.map((t) => (t.id === row.id ? row : t))
        : [...s.topics, row],
      revisions,
    };
  }
  function saveRow(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    const { kind } = modal;
    let row: Row = { ...modal.row, updated: myToday };
    if (kind === "points") {
      const wrong = String(row.distractors || "").trim();
      const parts = wrong
        .split("|")
        .map((w) => w.trim().toLowerCase().normalize("NFC"));
      if (String(row.cue || "").length > 1000 || wrong.length > 1000) {
        setToast(
          "Use up to 1,000 characters per hint or list of alternate answers.",
        );
        return;
      }
      if (
        wrong &&
        (parts.length !== 3 ||
          !parts.every(Boolean) ||
          new Set([row.content.trim().toLowerCase().normalize("NFC"), ...parts])
            .size !== 4)
      ) {
        setToast(
          "Enter three different incorrect answers separated by | or leave the field empty.",
        );
        return;
      }
    }
    if (kind === "mocks") {
      if (
        n(row.correct) + n(row.incorrect) + n(row.unattempted) !==
        n(row.total)
      ) {
        setToast(
          "Correct, incorrect and unattempted must equal total questions.",
        );
        return;
      }
      if (n(row.max) <= 0 || n(row.total) <= 0) {
        setToast("Maximum marks and total questions must be positive.");
        return;
      }
    }
    if (kind === "tasks") {
      if (row.start && row.end) {
        const mins = (v: string) => {
          const [h, m] = v.split(":").map(Number);
          return h * 60 + m;
        };
        if (mins(row.end) <= mins(row.start)) {
          setToast("End time must be after start time.");
          return;
        }
        row.duration = mins(row.end) - mins(row.start);
      }
      if (row.status === "Completed" && !row.completed) row.completed = myToday;
    }
    if (
      kind === "subjects" &&
      data.subjects.some((x) => x.name === row.name && x.id !== row.id)
    ) {
      setToast("A subject with this name already exists.");
      return;
    }
    update((s) => {
      if (kind === "topics") return completeTopic(s, row);
      const old = s[kind].find((t) => t.id === row.id);
      let next = {
        ...s,
        [kind]: old
          ? s[kind].map((x) => (x.id === row.id ? row : x))
          : [...s[kind], row],
      };
      if (kind === "subjects" && old && old.name !== row.name) {
        if (next.timer?.subject === old.name)
          next.timer = { ...next.timer, subject: row.name };
        const keys = [
          "topics",
          "tasks",
          "notes",
          "points",
          "revisions",
          "mocks",
          "mistakes",
          "sessions",
        ] as const;
        for (const key of keys)
          next[key] = s[key].map((t) =>
            t.subject === old.name ? { ...t, subject: row.name } : t,
          );
      }
      return next;
    });
    setModal(null);
    setToast("Changes applied");
  }
  function open(kind: Collection, row?: Row, extra: Record<string, any> = {}) {
    const defaults: Record<Collection, Record<string, any>> = {
      tasks: {
        title: "",
        subject: "General",
        topic: "",
        date,
        start: "19:30",
        end: "20:00",
        duration: 30,
        actual: 0,
        status: "Pending",
        priority: "Normal",
        remarks: "",
      },
      subjects: { name: "", ml: "" },
      topics: {
        title: "",
        subject: subject || subjects[0],
        description: "",
        status: "Not Started",
        priority: "Normal",
        difficulty: "Medium",
        confidence: "Not rated",
        source: "",
      },
      notes: {
        title: "",
        subject: subject || "General",
        topic: "",
        content: "",
        tags: "",
        source: "",
        pinned: false,
      },
      points: {
        title: "",
        subject: "General",
        topic: "",
        content: "",
        category: "Important fact",
        importance: "High",
        source: "",
        memorized: false,
        bookmarked: false,
      },
      revisions: {
        title: "",
        subject: "General",
        date: myToday,
        status: "Pending",
        confidence: "Not rated",
        remarks: "",
      },
      mocks: {
        title: "",
        date: myToday,
        type: "Full mock",
        subject: "General",
        total: 100,
        correct: 0,
        incorrect: 0,
        unattempted: 100,
        max: 100,
        mark: settings.correct,
        negative: settings.negative,
        minutes: 90,
        remarks: "",
      },
      mistakes: {
        title: "",
        subject: "General",
        topic: "",
        question: "",
        answer: "",
        correct: "",
        explanation: "",
        source: "",
        category: "Lack of Knowledge",
        status: "Pending",
      },
    };
    const names = {
      tasks: "Task",
      subjects: "Subject",
      topics: "Topic",
      notes: "Note",
      points: "Key point",
      revisions: "Revision",
      mocks: "Mock test",
      mistakes: "Mistake",
    };
    setModal({
      kind,
      row: row
        ? { ...row }
        : { id: uid(), created: myToday, ...defaults[kind], ...extra },
      title: (row ? "Edit " : "Add ") + names[kind],
    });
  }
  const toggleTask = (t: Row) => {
    update((s) => ({
      ...s,
      tasks: s.tasks.map((x) =>
        x.id === t.id
          ? {
              ...x,
              status: completed(x) ? "Pending" : "Completed",
              completed: completed(x) ? "" : myToday,
            }
          : x,
      ),
    }));
  };
  const fields = (kind: Collection): Field[] => {
    const sub = opt("subject", "Subject", ["General", ...subjects]),
      topic = f("topic", "Topic"),
      title = f("title", "Title", "text", true),
      src = f("source", "Source reference"),
      remarks = f("remarks", "Remarks", "textarea"),
      confidence = opt("confidence", "Confidence", [
        "Not rated",
        "Low",
        "Medium",
        "High",
      ]),
      priority = opt("priority", "Priority", ["Low", "Normal", "High"]);
    return {
      tasks: [
        title,
        sub,
        topic,
        f("description", "Description", "textarea"),
        f("date", "Study date", "date", true),
        f("start", "Start time", "time", true),
        f("end", "End time", "time", true),
        f("actual", "Actual minutes", "number"),
        priority,
        opt("status", "Status", [
          "Pending",
          "In Progress",
          "Completed",
          "Skipped",
        ]),
        remarks,
      ],
      subjects: [
        f("name", "Subject name", "text", true),
        f("ml", "Malayalam label"),
      ],
      topics: [
        title,
        opt("subject", "Subject", subjects),
        f("description", "Description", "textarea"),
        priority,
        opt("difficulty", "Difficulty", ["Easy", "Medium", "Hard"]),
        opt("status", "Learning status", [
          "Not Started",
          "Learning",
          "Completed",
          "Revised",
        ]),
        confidence,
        src,
      ],
      notes: [
        title,
        sub,
        topic,
        f("content", "Note content (Markdown supported)", "textarea", true),
        f("tags", "Tags (comma separated)"),
        src,
        f("pinned", "Pin note", "checkbox"),
      ],
      points: [
        title,
        sub,
        topic,
        f("content", "Key point", "textarea", true),
        f("cue", "Memory hint (optional)"),
        f("distractors", "Three wrong choices separated by | (optional)"),
        opt("category", "Category", [
          "Important fact",
          "Date",
          "Event",
          "Article",
          "Person",
          "Formula",
          "Definition",
        ]),
        opt("importance", "Importance", ["Low", "Normal", "High"]),
        src,
        f("memorized", "Memorized", "checkbox"),
        f("bookmarked", "Bookmarked", "checkbox"),
      ],
      revisions: [
        title,
        sub,
        f("date", "Revision date", "date", true),
        opt("status", "Status", ["Pending", "Completed"]),
        confidence,
        remarks,
      ],
      mocks: [
        title,
        f("date", "Test date", "date", true),
        opt("type", "Test type", [
          "Full mock",
          "Practice paper",
          "Previous year paper",
          "Subject test",
        ]),
        sub,
        f("total", "Total questions", "number"),
        f("correct", "Correct answers", "number"),
        f("incorrect", "Incorrect answers", "number"),
        f("unattempted", "Unattempted", "number"),
        f("mark", "Marks per correct", "decimal"),
        f("negative", "Negative marks per incorrect", "decimal"),
        f("max", "Maximum marks", "number"),
        f("minutes", "Time taken (min)", "number"),
        remarks,
      ],
      mistakes: [
        title,
        sub,
        topic,
        f("question", "Question", "textarea", true),
        f("answer", "My answer"),
        f("correct", "Correct answer"),
        f("explanation", "Explanation", "textarea"),
        src,
        opt("category", "Mistake category", [
          "Lack of Knowledge",
          "Confusion",
          "Calculation Error",
          "Careless Mistake",
          "Time Management",
          "Guessing",
        ]),
        opt("status", "Review status", ["Pending", "Reviewed", "Resolved"]),
      ],
    }[kind];
  };
  const filter = (items: Row[]) =>
    items.filter(
      (r) =>
        (subjectFilter === "All subjects" || r.subject === subjectFilter) &&
        (statusFilter === "All" || r.status === statusFilter) &&
        (!query ||
          JSON.stringify(r).toLowerCase().includes(query.toLowerCase())),
    );
  const searchbar = (statuses?: string[]) => (
    <div className="filters">
      <div className="search">
        <Search size={17} />
        <input
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <select
        value={subjectFilter}
        onChange={(e) => setSubjectFilter(e.target.value)}
      >
        <option>All subjects</option>
        {["General", ...subjects].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {statuses && (
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      )}
    </div>
  );
  const actions = (kind: Collection, r: Row) => (
    <div className="row-actions">
      <IconButton title="Edit" onClick={() => open(kind, r)}>
        <Pencil size={15} />
      </IconButton>
      <IconButton title="Delete" onClick={() => remove(kind, r)}>
        <Trash2 size={15} />
      </IconButton>
    </div>
  );
  const addButton = (
    kind: Collection,
    text: string,
    extras?: Record<string, any>,
  ) => (
    <Button kind="primary" onClick={() => open(kind, undefined, extras)}>
      <Plus size={17} />
      {text}
    </Button>
  );
  function taskTable(rows: Row[], showDate = false) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th className="check-col"></th>
              {showDate && <th>Date</th>}
              <th>Time</th>
              <th>Study session</th>
              <th>Planned</th>
              <th>Actual</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows
                .sort(
                  (a, b) =>
                    a.date.localeCompare(b.date) ||
                    a.start.localeCompare(b.start),
                )
                .map((t) => (
                  <tr key={t.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={completed(t)}
                        onChange={() => toggleTask(t)}
                        aria-label={"Complete " + t.title}
                      />
                    </td>
                    {showDate && <td>{niceDate(t.date)}</td>}
                    <td className="mono">
                      {t.start} – {t.end}
                    </td>
                    <td>
                      <strong>{t.title}</strong>
                      <div className="subtext">{t.topic || t.subject}</div>
                    </td>
                    <td>{t.duration}m</td>
                    <td>
                      <button
                        className="text-button"
                        onClick={() => open("tasks", t)}
                      >
                        {n(t.actual)}m
                      </button>
                    </td>
                    <td>
                      <Badge>{t.status}</Badge>
                    </td>
                    <td>
                      <div className="row-actions">
                        {subjectFor(t.subject) && (
                          <IconButton
                            title={"Practise " + t.subject}
                            onClick={() =>
                              changeTab("Activities", {
                                filter: subjectFor(t.subject),
                                mode: "flash",
                              })
                            }
                          >
                            <Layers size={16} />
                          </IconButton>
                        )}
                        <IconButton
                          title="Add note"
                          onClick={() =>
                            open("notes", undefined, {
                              title: t.topic || t.title,
                              subject: t.subject,
                              topic: t.topic,
                            })
                          }
                        >
                          <NotebookPen size={16} />
                        </IconButton>
                        <IconButton
                          title="Duplicate task"
                          onClick={() =>
                            open("tasks", undefined, {
                              ...t,
                              id: uid(),
                              status: "Pending",
                              actual: 0,
                              completed: "",
                            })
                          }
                        >
                          <Copy size={15} />
                        </IconButton>
                        {actions("tasks", t)}
                      </div>
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan={8}>
                  <Empty
                    title="No sessions scheduled"
                    desc="Choose another date or create a task."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }
  const stat = (
    title: string,
    value: React.ReactNode,
    foot: React.ReactNode,
    Icon: any,
  ) => (
    <div className="stat">
      <div className="stat-label">
        {title}
        <Icon size={18} />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{foot}</div>
    </div>
  );
  const panelTitle = (title: string, action?: React.ReactNode) => (
    <div className="panel-title">
      <h3>{title}</h3>
      {action}
    </div>
  );
  const miniWeek = () => {
    const base = addDays(
      date,
      -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7),
    );
    let days = Array.from({ length: 7 }, (_, i) => addDays(base, i));
    const max = Math.max(420, ...days.map(dayActual));
    return (
      <div className="week-chart">
        {days.map((d) => (
          <div className="chart-day" key={d}>
            <div className="chart-track">
              <div
                className="chart-goal"
                style={{
                  height:
                    (data.tasks
                      .filter((t) => t.date === d)
                      .reduce((a, b) => a + n(b.duration), 0) /
                      max) *
                      100 +
                    "%",
                }}
              />
              <div
                className="chart-fill"
                style={{
                  height:
                    Math.max(dayActual(d) ? 4 : 0, (dayActual(d) / max) * 100) +
                    "%",
                }}
                title={hm(dayActual(d))}
              />
            </div>
            <strong>{Math.round((dayActual(d) / 60) * 10) / 10}h</strong>
            <span>
              {new Date(d + "T12:00:00Z").toLocaleDateString("en", {
                weekday: "short",
                timeZone: "UTC",
              })}
            </span>
          </div>
        ))}
      </div>
    );
  };
  function mockChart() {
    const ms = [...sortedMocks].reverse().slice(-12);
    return (
      <div className="mock-chart">
        <div className="score-lines">
          {[100, settings.target, settings.minimum, settings.cutoff, 0]
            .sort((a, b) => b - a)
            .map((v, i) => (
              <div
                key={i}
                style={{ bottom: v + "%" }}
                className={i === 0 ? "grid-line" : "reference-line"}
              >
                <span>{v}</span>
              </div>
            ))}
          {ms.length ? (
            ms.map((r, i) => (
              <div
                key={r.id}
                className="mock-dot"
                style={{
                  left: 8 + (84 * i) / Math.max(1, ms.length - 1) + "%",
                  bottom: Math.max(0, Math.min(100, normalized(r))) + "%",
                }}
                title={r.title + ": " + normalized(r)}
              />
            ))
          ) : (
            <div className="chart-empty">
              Record a mock test to see your trend.
            </div>
          )}
        </div>
        <div className="chart-legend">
          <span>Cutoff reference: {settings.cutoff}</span>
          <span>
            Target: {settings.minimum} / {settings.target}
          </span>
        </div>
      </div>
    );
  }
  const overview = () => (
    <>
      <div className="welcome">
        <div>
          <div className="eyebrow">
            {new Date(myToday + "T12:00:00Z").toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </div>
          <h1>Good to see you, {settings.name}.</h1>
          <p>
            {day === 0
              ? "Preview your first study day."
              : "Keep track of your preparation, one study session at a time."}
          </p>
        </div>
        {!timer && (
          <Button kind="primary" onClick={() => setTimerOpen(true)}>
            <Play size={17} /> Start study timer
          </Button>
        )}
      </div>
      <div className="phase-panel">
        <div className="phase-top">
          <div>
            <div className="eyebrow">PREPARATION ROADMAP</div>
            <h2>
              {day === 0 ? "Ready to begin" : "Day " + day + " of " + totalDays}
            </h2>
            <p>{settings.exam}</p>
          </div>
          <div className="countdown">
            <strong>{remaining}</strong>
            <span>days remaining</span>
          </div>
        </div>
        <div className="phase-track">
          {stages(settings.start, settings.end).map((s) => (
            <div
              key={s.label}
              className={activePhase === s.label ? "active" : ""}
              style={{ flex: s.days }}
            >
              {s.label}
              <span>
                {niceDate(s.first)} – {niceDate(s.last)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="stats-grid">
        {stat(
          "Study time",
          hm(dayTime),
          <>Target {hm(dayTotal || settings.daily)}</>,
          Clock,
        )}
        {stat(
          "Daily completion",
          percent(done, todayTasks.length) + "%",
          <>
            {done} of {todayTasks.length} sessions
          </>,
          ClipboardCheck,
        )}
        {stat(
          "Syllabus completed",
          syllabusPct + "%",
          <Bar value={syllabusPct} />,
          BookOpen,
        )}
        {stat(
          "Study streak",
          streak + " days",
          <>Longest: {longest} days</>,
          Target,
        )}
      </div>
      {quickStudy()}
      <div className="panel">
        {panelTitle(
          "Study plan · " + niceDate(date),
          <div className="row-actions">
            <IconButton
              title="Previous day"
              onClick={() => setDate(addDays(date, -1))}
            >
              <ChevronLeft size={18} />
            </IconButton>
            <input
              className="date-input"
              type="date"
              value={date}
              onChange={(e) => e.target.value && setDate(e.target.value)}
            />
            <IconButton
              title="Next day"
              onClick={() => setDate(addDays(date, 1))}
            >
              <ChevronRight size={18} />
            </IconButton>
            {addButton("tasks", "Add task")}
          </div>,
        )}
        <div className="focus-list">
          {[...todayTasks]
            .sort((a, b) => a.start.localeCompare(b.start))
            .map((t) => (
              <label key={t.id} className={completed(t) ? "finished" : ""}>
                <input
                  type="checkbox"
                  aria-label={"Complete " + t.title}
                  checked={completed(t)}
                  onChange={() => toggleTask(t)}
                />
                <time>
                  {t.start} – {t.end}
                </time>
                <span>
                  <b>{t.title}</b>
                  {t.topic && t.topic !== t.title && <small>{t.topic}</small>}
                </span>
                <em>{t.duration}m</em>
              </label>
            ))}
          {!todayTasks.length && (
            <Empty
              title="No sessions planned for this date"
              desc="Pick a different day or add a task."
            />
          )}
        </div>
        <div className="panel-footer">
          <span>
            {done} of {todayTasks.length} sessions complete
          </span>
          <button
            className="text-button"
            onClick={() => changeTab("Study Planner")}
          >
            Open planner
          </button>
        </div>
      </div>
      <div className="two-col">
        <div className="panel pad">
          {panelTitle("Weekly study hours")}
          {miniWeek()}
          <div className="muted">
            Weekly target: {hm(settings.weekly)} · actual from study logs
          </div>
        </div>
        <div className="panel pad">
          {panelTitle(
            "Upcoming revisions",
            <button
              className="text-button"
              onClick={() => changeTab("Revision")}
            >
              View all
            </button>,
          )}
          {due.length ? (
            due.slice(0, 5).map((r) => (
              <div className="line-item" key={r.id}>
                <div>
                  <b>{r.title}</b>
                  <p>{niceDate(r.date)}</p>
                </div>
                <Badge>{r.date < myToday ? "Overdue" : "Due today"}</Badge>
              </div>
            ))
          ) : (
            <Empty
              title="No revisions due"
              desc="Complete a syllabus topic to schedule its reviews."
            />
          )}
        </div>
      </div>
      <StudyGuide />
    </>
  );
  const planner = () => {
    let start = date,
      end = date;
    if (view === "Weekly") {
      start = addDays(
        date,
        -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7),
      );
      end = addDays(start, 6);
    } else if (view === "Monthly") {
      start = date.slice(0, 7) + "-01";
      const next = new Date(Date.parse(start + "T12:00:00Z"));
      next.setUTCMonth(next.getUTCMonth() + 1);
      end = addDays(next.toISOString().slice(0, 10), -1);
    } else if (view === "List") {
      start = settings.start;
      end = settings.end;
    }
    const rows = filter(
      data.tasks.filter((t) => t.date >= start && t.date <= end),
    );
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Study planner</h1>
            <p>Organize sessions and log actual study time.</p>
          </div>
          {addButton("tasks", "Add task")}
        </div>

        <div className="panel pad">
          <div className="toolbar">
            <div className="segmented">
              {["Daily", "Weekly", "Monthly", "List"].map((v) => (
                <button
                  className={v === view ? "selected" : ""}
                  key={v}
                  onClick={() => setView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="row-actions">
              <IconButton
                title="Previous period"
                onClick={() =>
                  setDate(
                    addDays(
                      date,
                      view === "Weekly" ? -7 : view === "Monthly" ? -30 : -1,
                    ),
                  )
                }
              >
                <ChevronLeft size={18} />
              </IconButton>
              <input
                type="date"
                value={date}
                onChange={(e) => e.target.value && setDate(e.target.value)}
              />
              <IconButton
                title="Next period"
                onClick={() =>
                  setDate(
                    addDays(
                      date,
                      view === "Weekly" ? 7 : view === "Monthly" ? 30 : 1,
                    ),
                  )
                }
              >
                <ChevronRight size={18} />
              </IconButton>
              <Button
                onClick={() =>
                  setDate(myToday < settings.start ? settings.start : myToday)
                }
              >
                Today
              </Button>
            </div>
          </div>
          {searchbar(["Pending", "In Progress", "Completed", "Skipped"])}
          <div className="summary-line">
            <span>
              <b>{rows.length}</b> sessions
            </span>
            <span>
              <b>{hm(rows.reduce((a, b) => a + n(b.duration), 0))}</b> planned
            </span>
            <span>
              <b>{hm(actual(rows))}</b> actual
            </span>
          </div>
          {view === "Monthly" ? (
            <div className="calendar-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="calendar-label">
                  {d}
                </div>
              ))}
              {Array.from(
                {
                  length: (new Date(start + "T12:00:00Z").getUTCDay() + 6) % 7,
                },
                (_, i) => (
                  <div key={"blank" + i} />
                ),
              )}
              {Array.from({ length: diff(end, start) + 1 }, (_, i) => {
                const d = addDays(start, i),
                  t = rows.filter((r) => r.date === d);
                return (
                  <button
                    className={
                      "calendar-cell " + (d === date ? "selected-day" : "")
                    }
                    key={d}
                    onClick={() => {
                      setDate(d);
                      setView("Daily");
                    }}
                  >
                    <b>{i + 1}</b>
                    <span>{t.length} tasks</span>
                    <Bar
                      value={percent(t.filter(completed).length, t.length)}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            taskTable(
              rows.slice(0, view === "List" ? 150 : 500),
              view !== "Daily",
            )
          )}
          {view === "List" && rows.length > 150 && (
            <p className="muted">
              Showing first 150 matching sessions. Narrow the date using daily,
              weekly or monthly view, or search.
            </p>
          )}
        </div>
        <div className="panel pad">
          <h3>Bulk plan creation</h3>
          <p className="muted">
            Fill any missing default study sessions from your current timetable.
            Existing entries are preserved.
          </p>
          <Button
            onClick={() => {
              const planned = buildPlan(settings, data.topics);
              const ids = new Set(data.tasks.map((t) => t.id));
              const added = planned.filter((t) => !ids.has(t.id));
              update((s) => ({ ...s, tasks: [...s.tasks, ...added] }));
              setToast(added.length + " sessions created");
            }}
          >
            <Plus size={16} /> Generate missing sessions
          </Button>
        </div>
      </>
    );
  };
  const subjectPage = () => {
    const selected = data.subjects.find((s) => s.name === subject);
    return (
      <>
        <div className="page-head">
          <div>
            {selected && (
              <button className="text-button" onClick={() => setSubject("")}>
                <ChevronLeft size={16} /> All subjects
              </button>
            )}
            <h1>{selected ? selected.name : "Subjects & syllabus"}</h1>
            <p>
              {selected
                ? selected.ml
                : "Track the topics from your supplied Police Constable syllabus."}
            </p>
          </div>
          {selected
            ? addButton("topics", "Add topic", { subject })
            : addButton("subjects", "Add subject")}
        </div>
        {selected ? (
          <div className="panel pad">
            {searchbar(["Not Started", "Learning", "Completed", "Revised"])}
            <div className="summary-line">
              <span>
                {
                  data.topics.filter(
                    (t) => t.subject === subject && completed(t),
                  ).length
                }{" "}
                / {data.topics.filter((t) => t.subject === subject).length}{" "}
                complete
              </span>
              <PaperLink
                className="text-button"
                href="/papers/syllabus.pdf"
                target="_blank"
              >
                Syllabus PDF
              </PaperLink>
            </div>
            {filter(data.topics.filter((t) => t.subject === subject)).map(
              (t) => (
                <div className="line-item" key={t.id}>
                  <div className="grow">
                    <b>{t.title}</b>
                    <p>
                      {t.difficulty} · {t.confidence} confidence ·{" "}
                      {
                        data.revisions.filter(
                          (r) => r.topicId === t.id && r.status === "Completed",
                        ).length
                      }{" "}
                      revisions
                    </p>
                  </div>
                  <select
                    value={t.status}
                    onChange={(e) =>
                      update((s) =>
                        completeTopic(s, { ...t, status: e.target.value }),
                      )
                    }
                  >
                    {["Not Started", "Learning", "Completed", "Revised"].map(
                      (v) => (
                        <option key={v}>{v}</option>
                      ),
                    )}
                  </select>
                  {actions("topics", t)}
                </div>
              ),
            )}
          </div>
        ) : (
          <>
            <div className="panel pad syllabus-summary">
              <div>
                <h3>Overall completion</h3>
                <strong className="big-number">{syllabusPct}%</strong>
                <p>
                  {data.topics.filter(completed).length} of {data.topics.length}{" "}
                  topics completed or revised
                </p>
              </div>
              <Bar value={syllabusPct} />
            </div>
            <div className="subject-grid">
              {data.subjects.map((s) => {
                const ts = data.topics.filter((t) => t.subject === s.name);
                const count = ts.filter(completed).length;
                return (
                  <div className="subject-card" key={s.id}>
                    <button
                      onClick={() => setSubject(s.name)}
                      className="subject-main"
                    >
                      <div className="subject-icon">
                        <BookOpen size={22} />
                      </div>
                      <h3>{s.name}</h3>
                      <p>{s.ml}</p>
                      <div className="subject-count">
                        <span>
                          {count}/{ts.length} topics
                        </span>
                        <b>{percent(count, ts.length)}%</b>
                      </div>
                      <Bar value={percent(count, ts.length)} />
                    </button>
                    <div className="subject-bottom">
                      <button
                        className="text-button"
                        onClick={() => setSubject(s.name)}
                      >
                        View topics
                      </button>
                      {actions("subjects", s)}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </>
    );
  };
  const notebook = (kind: "notes" | "points" | "mistakes") => {
    const config = {
      notes: ["Quick notes", "Capture short notes as you study.", "Add note"],
      points: [
        "Key points",
        "Save facts, formulas, dates and other exam essentials.",
        "Add key point",
      ],
      mistakes: [
        "Mistake book",
        "Review errors from practice and external mock tests.",
        "Log mistake",
      ],
    }[kind];
    const rows = filter(data[kind]).sort(
      (a, b) =>
        Number(b.pinned || b.bookmarked) - Number(a.pinned || a.bookmarked) ||
        String(b.updated || b.created).localeCompare(
          String(a.updated || a.created),
        ),
    );
    return (
      <>
        <div className="page-head">
          <div>
            <h1>{config[0]}</h1>
            <p>{config[1]}</p>
          </div>
          {addButton(kind, config[2])}
        </div>
        {kind === "points" && (
          <ImportPoints
            data={data}
            add={(rows) =>
              update((st) => ({
                ...st,
                points: [
                  ...st.points,
                  ...rows.map((r) => ({
                    ...r,
                    created: myToday,
                    updated: myToday,
                  })),
                ],
              }))
            }
          />
        )}
        <div className={"panel pad notebook notebook-" + kind}>
          {searchbar(
            kind === "mistakes"
              ? ["Pending", "Reviewed", "Resolved"]
              : undefined,
          )}
          {rows.length ? (
            <div className="note-grid">
              {rows.map((r) => (
                <article key={r.id} className="note-card">
                  <div className="note-top">
                    <Badge>{r.subject}</Badge>
                    {actions(kind, r)}
                  </div>
                  <h3>{r.title}</h3>
                  {r.topic && <p className="muted">{r.topic}</p>}
                  {kind === "mistakes" ? (
                    <>
                      <p>{r.question}</p>
                      <details className="mistake-solution">
                        <summary>Check correction</summary>
                        <div className="answer-row">
                          <span>My answer: {r.answer}</span>
                          <b>Correct: {r.correct}</b>
                        </div>
                        <p>{r.explanation}</p>
                      </details>
                      <Badge>{r.category}</Badge>
                      <select
                        value={r.status}
                        onChange={(e) =>
                          update((s) => ({
                            ...s,
                            mistakes: s.mistakes.map((x) =>
                              x.id === r.id
                                ? { ...x, status: e.target.value }
                                : x,
                            ),
                          }))
                        }
                      >
                        {["Pending", "Reviewed", "Resolved"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <>
                      <div className="note-content">
                        {safeTextMarkdown(r.content || "")}
                      </div>
                      {r.tags && <p className="muted">{r.tags}</p>}
                      {r.cue && (
                        <p className="muted" lang="ml">
                          {r.cue}
                        </p>
                      )}
                      {kind === "points" && (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={r.memorized}
                            onChange={() =>
                              update((s) => ({
                                ...s,
                                points: s.points.map((x) =>
                                  x.id === r.id
                                    ? { ...x, memorized: !x.memorized }
                                    : x,
                                ),
                              }))
                            }
                          />{" "}
                          Memorized
                        </label>
                      )}
                      <div className="note-bottom">
                        <button
                          className="text-button"
                          onClick={() => {
                            const k =
                              kind === "notes" ? "pinned" : "bookmarked";
                            update((s) => ({
                              ...s,
                              [kind]: s[kind].map((x) =>
                                x.id === r.id ? { ...x, [k]: !x[k] } : x,
                              ),
                            }));
                          }}
                        >
                          <Bookmark
                            size={15}
                            fill={
                              r.pinned || r.bookmarked ? "currentColor" : "none"
                            }
                          />
                          {r.pinned || r.bookmarked ? "Saved" : "Pin"}
                        </button>
                        <button
                          className="text-button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(r.content);
                              setToast("Copied");
                            } catch {
                              setToast("Unable to copy");
                            }
                          }}
                        >
                          <Copy size={15} /> Copy
                        </button>
                        {kind === "points" && (
                          <button
                            className="text-button"
                            onClick={() =>
                              open("revisions", undefined, {
                                title: r.title,
                                subject: r.subject,
                              })
                            }
                          >
                            Review
                          </button>
                        )}
                      </div>
                    </>
                  )}
                  {r.source && <p className="muted">Source: {r.source}</p>}
                  <small>
                    Updated {niceDate(r.updated || r.created || myToday)}
                  </small>
                </article>
              ))}
            </div>
          ) : (
            <Empty
              title={"No " + config[0].toLowerCase() + " yet"}
              desc="Start adding your own study records."
            />
          )}
        </div>
      </>
    );
  };
  const revisionPage = () => {
    const groups = [
      [
        "Overdue",
        data.revisions.filter(
          (r) => r.status !== "Completed" && r.date < myToday,
        ),
      ],
      [
        "Due today",
        data.revisions.filter(
          (r) => r.status !== "Completed" && r.date === myToday,
        ),
      ],
      [
        "Upcoming",
        data.revisions.filter(
          (r) => r.status !== "Completed" && r.date > myToday,
        ),
      ],
      ["Completed", data.revisions.filter((r) => r.status === "Completed")],
    ] as const;
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Revision manager</h1>
            <p>
              Spaced revision at day {settings.intervals.join(", ")} after
              completion.
            </p>
          </div>
          {addButton("revisions", "Add revision")}
        </div>
        <div className="revision-timeline">
          {!data.revisions.length && (
            <Empty
              title="Your revision list is clear"
              desc="Complete a topic in Subjects to schedule reviews, or add a revision above."
            />
          )}
          {groups
            .filter(([, rows]) => rows.length)
            .map(([title, rows]) => (
              <div className="panel pad" key={title}>
                {panelTitle(title + " · " + rows.length)}
                {rows.length ? (
                  rows
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((r) => (
                      <div className="line-item" key={r.id}>
                        <input
                          type="checkbox"
                          checked={r.status === "Completed"}
                          onChange={() =>
                            update((s) => ({
                              ...s,
                              revisions: s.revisions.map((x) =>
                                x.id === r.id
                                  ? {
                                      ...x,
                                      status:
                                        x.status === "Completed"
                                          ? "Pending"
                                          : "Completed",
                                    }
                                  : x,
                              ),
                            }))
                          }
                        />
                        <div className="grow">
                          <b>{r.title}</b>
                          <p>
                            {r.subject} · {niceDate(r.date)}
                            {r.interval ? " · Day " + r.interval : ""}
                          </p>
                        </div>
                        <Badge>{r.status}</Badge>
                        {actions("revisions", r)}
                      </div>
                    ))
                ) : (
                  <p className="muted">No tasks in this section.</p>
                )}
              </div>
            ))}
        </div>
      </>
    );
  };
  const mocksPage = () => (
    <>
      <div className="page-head no-print">
        <h1>Mock tests</h1>
        <div className="segmented">
          <button
            className={!mockLog ? "selected" : ""}
            aria-pressed={!mockLog}
            onClick={() => setMockLog(false)}
          >
            Practice papers
          </button>
          <button
            className={mockLog ? "selected" : ""}
            aria-pressed={mockLog}
            onClick={() => setMockLog(true)}
          >
            Score log
          </button>
        </div>
      </div>
      {!mockLog ? (
        <Practice
          data={data}
          history={history}
          draft={paperDraft}
          setDraft={setPaperDraft}
          record={record}
          log={(r) => open("mocks", undefined, r)}
          goToPoints={() => changeTab("Key Points")}
        />
      ) : (
        <>
          <div className="practice-links">
            <p className="grow">
              Record a practice set, an external mock or a previous paper.
            </p>
            {addButton("mocks", "Record test")}
          </div>
          {data.mocks.length > 0 && (
            <>
              <p className="performance-line">
                {data.mocks.length} recorded · Latest{" "}
                {normalized(sortedMocks[0])} · Average{" "}
                {(
                  data.mocks.reduce((sum, r) => sum + normalized(r), 0) /
                  data.mocks.length
                ).toFixed(1)}{" "}
                · Best {Math.max(...data.mocks.map(normalized))} out of 100
              </p>
              <div className="panel pad">
                {panelTitle("Score trend")}
                {mockChart()}
                <p className="muted">
                  The cutoff is a personal reference. Each entry uses the marks
                  you chose when recording it.
                </p>
              </div>
            </>
          )}
          <div className="panel pad">
            {panelTitle("Test history")}
            {data.mocks.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Date</th>
                      <th>Net score</th>
                      <th>Accuracy</th>
                      <th>Attempt</th>
                      <th>Change</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMocks.map((r, i) => {
                      const last = sortedMocks
                        .slice(i + 1)
                        .find(
                          (t) => t.type === r.type && t.subject === r.subject,
                        );
                      return (
                        <tr key={r.id}>
                          <td>
                            <b>{r.title}</b>
                            <div className="muted">
                              {r.type} · {r.subject}
                            </div>
                          </td>
                          <td>{niceDate(r.date)}</td>
                          <td>
                            {score(r)} / {r.max}
                          </td>
                          <td>
                            {percent(
                              n(r.correct),
                              n(r.correct) + n(r.incorrect),
                            )}
                            %
                          </td>
                          <td>
                            {percent(n(r.correct) + n(r.incorrect), n(r.total))}
                            %
                          </td>
                          <td>
                            {last
                              ? (normalized(r) - normalized(last)).toFixed(1)
                              : "—"}
                          </td>
                          <td>{actions("mocks", r)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty
                title="No mock test results yet"
                desc="Open an answer-marked paper in Resources and record your marks here."
              />
            )}
          </div>
        </>
      )}
    </>
  );
  const progressPage = () => {
    const ts = data.tasks.filter(
        (t) => t.date >= rangeStart && t.date <= rangeEnd,
      ),
      ss = data.sessions.filter(
        (s) => s.date >= rangeStart && s.date <= rangeEnd && !s.task,
      ),
      a = actual(ts) + ss.reduce((sum, s) => sum + n(s.minutes), 0),
      plan = ts.reduce((sum, t) => sum + n(t.duration), 0),
      rs = data.revisions.filter(
        (r) => r.date >= rangeStart && r.date <= rangeEnd,
      );
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Progress & analytics</h1>
            <p>Review real study activity and identify priority areas.</p>
          </div>
        </div>
        <div className="panel pad">
          <div className="toolbar">
            <label>
              From{" "}
              <input
                type="date"
                value={rangeStart}
                onChange={(e) => setRangeStart(e.target.value)}
              />
            </label>
            <label>
              To{" "}
              <input
                type="date"
                value={rangeEnd}
                onChange={(e) => setRangeEnd(e.target.value)}
              />
            </label>
          </div>
          <dl className="range-summary">
            <div>
              <dt>Study time</dt>
              <dd>
                {hm(a)} of {hm(plan)} planned
              </dd>
            </div>
            <div>
              <dt>Sessions completed</dt>
              <dd>
                {ts.filter(completed).length} / {ts.length}
              </dd>
            </div>
            <div>
              <dt>Revisions completed</dt>
              <dd>
                {rs.filter(completed).length} / {rs.length}
              </dd>
            </div>
          </dl>
        </div>
        <Suspense fallback={<p>Loading study hours…</p>}>
          <StudyChart tasks={ts} sessions={ss} />
        </Suspense>
        <div className="panel pad">
          {panelTitle("Subject-wise completion")}
          <div className="subject-progress">
            {data.subjects.map((s) => {
              const all = data.topics.filter((t) => t.subject === s.name),
                done = all.filter(completed).length;
              return (
                <div className="progress-row" key={s.id}>
                  <b>{s.name}</b>
                  <Bar value={percent(done, all.length)} />
                  <span>
                    {done}/{all.length} · {percent(done, all.length)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="two-col">
          <div className="panel pad">
            <h3>Backlog</h3>
            <div className="big-number">
              {
                data.tasks.filter(
                  (t) =>
                    t.date < myToday && !completed(t) && t.status !== "Skipped",
                ).length
              }
            </div>
            <p className="muted">Past sessions awaiting completion</p>
          </div>
          <div className="panel pad">
            <h3>Repeated mistake categories</h3>
            {data.mistakes.length ? (
              [...new Set(data.mistakes.map((m) => m.category))].map((c) => (
                <div className="line-item" key={c}>
                  <span className="grow">{c}</span>
                  <b>{data.mistakes.filter((m) => m.category === c).length}</b>
                </div>
              ))
            ) : (
              <Empty title="No mistakes recorded" />
            )}
          </div>
        </div>
      </>
    );
  };
  const resourcesPage = () => (
    <>
      <div className="page-head">
        <div>
          <h1>Reference library</h1>
          <p>
            {user.papers
              ? "Open a paper or record your score."
              : "The paper index and score tracker are available. PDF access is restricted by the owner."}
          </p>
        </div>
      </div>
      <div className="resource-banner">
        <div className="file-icon">
          <FileText size={32} />
        </div>
        <div className="grow">
          <h2>Police Constable — detailed syllabus</h2>
          <p>
            Supplied PDF · Armed Police Battalion / Woman Police Constable · 20
            pages
          </p>
        </div>
        <PaperLink
          className="button primary"
          target="_blank"
          href="/papers/syllabus.pdf"
        >
          Open syllabus
        </PaperLink>
      </div>
      <div className="official-refs">
        <strong>Kerala PSC · 58/2026/M</strong>
        <a
          className="text-button"
          rel="noopener noreferrer"
          target="_blank"
          href="https://www.keralapsc.gov.in/police-constable-trainee-armed-police-battalionwoman-police-constable-malayalam"
        >
          Official question paper
        </a>
        <a
          className="text-button"
          rel="noopener noreferrer"
          target="_blank"
          href="https://www.keralapsc.gov.in/node/60335"
        >
          Final answer key
        </a>
      </div>
      <div className="two-col resource-columns">
        <div className="panel pad">
          <h3>Syllabus weightage</h3>
          <p className="muted">Marks in the supplied syllabus, total 100.</p>
          {weights.map(([name, mark]) => (
            <div className="weight-row" key={name}>
              <span>{name}</span>
              <div className="weight-bar">
                <span style={{ width: (mark / 20) * 100 + "%" }} />
              </div>
              <b>{mark}</b>
            </div>
          ))}
        </div>
        <div className="panel pad">
          <h3>Question papers</h3>
          <p className="muted">
            2021–2026 · 13 papers · 1,300 questions (1,291 marked valid
            according to the compilation). Deleted questions are excluded from
            the listed valid counts.
          </p>
          <div className="search">
            <Search size={17} />
            <input
              aria-label="Search original question papers"
              placeholder="Search code, year or exam"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {paperData
            .map((p, i) => ({ p, i }))
            .filter(({ p }) =>
              p.join(" ").toLowerCase().includes(query.toLowerCase()),
            )
            .map(({ p, i }) => (
              <div className="paper-item" key={p[0]}>
                <div className="pdf-icon">
                  <FileText size={20} />
                </div>
                <div className="grow">
                  <b>
                    {p[0]} <span className="muted">{p[1]}</span>
                  </b>
                  <p>{p[2]}</p>
                  <small>{p[3]} valid questions · Answer-marked</small>
                  <div className="paper-actions">
                    <PaperLink
                      className="text-button"
                      href={
                        "/papers/paper-" +
                        String(i + 1).padStart(2, "0") +
                        ".pdf"
                      }
                      target="_blank"
                    >
                      Open PDF
                    </PaperLink>
                    <button
                      className="text-button"
                      onClick={() =>
                        open("mocks", undefined, {
                          title: p[0] + " · " + p[2],
                          type: "Previous year paper",
                          total: p[3],
                          unattempted: p[3],
                          max: p[3],
                        })
                      }
                    >
                      Record score
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
      <p className="muted">
        The index follows the supplied compilation. Exam dates and answer
        markings have not been independently verified.
      </p>
    </>
  );
  const exportData = () => {
    const a = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    a.href = url;
    a.download = "studydesk-backup-" + myToday + ".json";
    a.click();
    URL.revokeObjectURL(url);
    setToast("Backup exported");
  };
  const importData = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const template = initial();
      const keys = [
        "subjects",
        "topics",
        "tasks",
        "notes",
        "points",
        "revisions",
        "mocks",
        "mistakes",
        "sessions",
      ];
      if (
        (parsed.activity !== undefined && !validHistory(parsed.activity)) ||
        !parsed.settings ||
        !keys.every(
          (k) =>
            Array.isArray(parsed[k]) &&
            parsed[k].every((r: any) => typeof r.id === "string"),
        ) ||
        typeof parsed.settings.name !== "string" ||
        !Array.isArray(parsed.settings.intervals) ||
        !Array.isArray(parsed.settings.weekday) ||
        !Array.isArray(parsed.settings.sunday)
      )
        throw Error("Invalid backup format");
      await api.post("/backup/validate", parsed);
      if (!confirm("Replace your StudyDesk data with this backup?")) return;
      setRangeStart(parsed.settings.start);
      setRangeEnd(parsed.settings.end);
      setDate(parsed.settings.start);
      update(() => ({ ...template, ...parsed }));
      setSettingsDraft({ ...parsed.settings });
      setToast("Backup imported");
    } catch (e) {
      setToast(message(e));
    }
  };
  const settingsPage = () => {
    const draft = settingsDraft || settings;
    const patch = (k: string, v: any) => setSettingsDraft({ ...draft, [k]: v });
    const editSchedule = (
      key: string,
      index: number,
      field: number,
      val: string,
    ) => {
      let rows = draft[key].map((r: string[]) => [...r]);
      rows[index][field] = val;
      if (field === 0 || field === 1) {
        let min = (v: string) => {
          const [h, m] = v.split(":").map(Number);
          return h * 60 + m;
        };
        rows[index][3] = String(
          Math.max(0, min(rows[index][1]) - min(rows[index][0])),
        );
      }
      patch(key, rows);
    };
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Settings</h1>
            <p>Personalize your study workspace.</p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (
              draft.start > draft.end ||
              diff(draft.end, draft.start) > 364 ||
              !draft.intervals.length ||
              new Set(draft.intervals).size !== draft.intervals.length ||
              [...draft.weekday, ...draft.sunday].some(
                (r: string[]) => n(r[3]) <= 0,
              )
            ) {
              setToast(
                "Check your preparation dates, timetable and intervals.",
              );
              return;
            }
            setRangeStart(draft.start);
            setRangeEnd(draft.end);
            update((s) => ({ ...s, settings: draft }));
            setToast("Settings updated");
          }}
        >
          <div className="panel pad">
            <h3>Study configuration</h3>
            <div className="form-grid">
              {[
                ["name", "Student name", "text"],
                ["exam", "Examination", "text"],
                ["start", "Study start", "date"],
                ["end", "Preparation completion", "date"],
                ["expected", "Expected exam period (unverified)", "text"],
                ["daily", "Daily target (minutes)", "number"],
                ["weekly", "Weekly target (minutes)", "number"],
                ["cutoff", "Previous cutoff reference", "number"],
                ["minimum", "Minimum target", "number"],
                ["target", "Final target", "number"],
                ["correct", "Marks per correct answer", "number"],
                ["negative", "Negative marks per incorrect", "number"],
              ].map(([k, l, t]) => (
                <label key={k}>
                  {l}
                  <input
                    required={k !== "expected"}
                    type={t}
                    step={k === "negative" || k === "correct" ? "any" : "1"}
                    min={t === "number" ? 0 : undefined}
                    value={draft[k]}
                    onChange={(e) =>
                      patch(
                        k,
                        t === "number"
                          ? Number(e.target.value)
                          : e.target.value,
                      )
                    }
                  />
                </label>
              ))}
              <label>
                Revision intervals (days)
                <input
                  value={draft.intervals.join(", ")}
                  onChange={(e) =>
                    patch(
                      "intervals",
                      e.target.value
                        .split(",")
                        .map(Number)
                        .filter((v) => v > 0 && Number.isInteger(v)),
                    )
                  }
                />
              </label>
              <label>
                Theme
                <select
                  value={draft.theme}
                  onChange={(e) => patch("theme", e.target.value)}
                >
                  <option>Light</option>
                  <option>Dark</option>
                </select>
              </label>
            </div>
          </div>
          {["weekday", "sunday"].map((key) => (
            <div className="panel pad" key={key}>
              <h3>
                {key === "weekday"
                  ? "Monday–Saturday timetable"
                  : "Sunday timetable"}
              </h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Start</th>
                      <th>End</th>
                      <th>Activity</th>
                      <th>Minutes</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft[key].map((r: string[], i: number) => (
                      <tr key={i}>
                        <td>
                          <input
                            type="time"
                            value={r[0]}
                            onChange={(e) =>
                              editSchedule(key, i, 0, e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="time"
                            value={r[1]}
                            onChange={(e) =>
                              editSchedule(key, i, 1, e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            value={r[2]}
                            onChange={(e) =>
                              editSchedule(key, i, 2, e.target.value)
                            }
                          />
                        </td>
                        <td>{r[3]}</td>
                        <td>
                          <IconButton
                            title="Remove session"
                            onClick={() =>
                              patch(
                                key,
                                draft[key].filter(
                                  (_: any, index: number) => index !== i,
                                ),
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                onClick={() =>
                  patch(key, [
                    ...draft[key],
                    ["12:00", "12:30", "New session", "30"],
                  ])
                }
              >
                <Plus size={16} /> Add session
              </Button>
              <p className="muted">
                Changes are applied to newly created default sessions. Existing
                sessions remain unchanged.
              </p>
            </div>
          ))}
          <Button kind="primary" type="submit">
            <Check size={17} /> Save settings
          </Button>
        </form>
        <div className="panel pad">
          <h3>Personal backup & access</h3>
          <p className="muted">
            Your records are saved to your private StudyDesk account. Export a
            JSON backup before replacing data.
          </p>
          <div className="quick-actions">
            <button onClick={exportData}>
              <Download size={18} /> Export JSON
            </button>
            <label className="button secondary">
              <FolderOpen size={18} /> Import JSON
              <input
                type="file"
                accept=".json,application/json"
                hidden
                onChange={(e) =>
                  e.target.files?.[0] && importData(e.target.files[0])
                }
              />
            </label>
          </div>
        </div>
        <AccountSettings saving={saveState === "Saving…" || !!failed} />
      </>
    );
  };
  const timer = data.timer,
    elapsed = timer
      ? Math.max(
          0,
          n(timer.elapsed) + (timer.running ? now - n(timer.started) : 0),
        )
      : 0;
  const timerText = new Date(Math.min(elapsed, 86399999))
    .toISOString()
    .slice(11, 19);
  const startTimer = () =>
    update((s) => ({
      ...s,
      timer: {
        subject: timerSubject.current?.value || "General",
        task: timerTask.current?.value || "",
        started: Date.now(),
        elapsed: 0,
        running: true,
        id: uid(),
      },
    }));
  const timerToggle = () =>
    update((s) => ({
      ...s,
      timer: s.timer
        ? {
            ...s.timer,
            elapsed:
              n(s.timer.elapsed) +
              (s.timer.running ? Date.now() - n(s.timer.started) : 0),
            started: Date.now(),
            running: !s.timer.running,
          }
        : null,
    }));
  const stopTimer = () => {
    if (!timer) return;
    const minutes = Math.round(elapsed / 60000);
    if (minutes <= 0) {
      setToast("Study at least one minute before saving.");
      return;
    }
    update((s) => {
      if (!s.timer || s.sessions.some((x) => x.id === s.timer?.id)) return s;
      const session = {
        id: s.timer.id,
        subject: s.timer.subject,
        task: s.timer.task,
        minutes,
        date: myToday,
      };
      return {
        ...s,
        sessions: [...s.sessions, session],
        tasks: s.tasks.map((t) =>
          t.id === session.task ? { ...t, actual: n(t.actual) + minutes } : t,
        ),
        timer: null,
      };
    });
    setToast(minutes + " minutes recorded");
    setTimerOpen(false);
  };
  const pages: Record<Tab, () => React.ReactNode> = {
    Overview: overview,
    Activities: () => (
      <ActivitiesPanel
        data={data}
        ready={ready}
        date={date}
        start={launch}
        history={history}
        record={record}
        addPoint={() => open("points")}
      />
    ),
    "Study Planner": planner,
    Subjects: subjectPage,
    "Quick Notes": () => notebook("notes"),
    "Key Points": () => notebook("points"),
    Revision: revisionPage,
    "Mock Tests": mocksPage,
    "Mistake Book": () => notebook("mistakes"),
    Progress: progressPage,
    Resources: resourcesPage,
    Settings: settingsPage,
  };
  if (!ready)
    return (
      <main className="sd-login">
        <section className="panel sd-access">
          {failed ? (
            <>
              <h2>Unable to load your plan</h2>
              <p role="alert">{failed}</p>
              <button className="button" onClick={() => location.reload()}>
                Retry
              </button>
              <button className="button" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <p>Loading your study plan…</p>
          )}
        </section>
      </main>
    );
  return (
    <div className="app-shell">
      <aside className={"sidebar " + (drawer ? "drawer-open" : "")}>
        <div className="brand">
          <div className="brand-mark">
            <BookOpen size={24} strokeWidth={2.1} />
          </div>
          <div>
            <strong>
              StudyDesk<span>.</span>
            </strong>
            <small>Personal workspace</small>
          </div>
          <button
            className="drawer-close icon-button"
            onClick={() => setDrawer(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="sidebar-group">WORKSPACE</div>
        <nav>
          {nav.map(([name, Icon]) => (
            <React.Fragment key={name}>
              {name === "Resources" && (
                <div className="sidebar-group more">REFERENCE & ACCOUNT</div>
              )}
              <button
                className={tab === name ? "active" : ""}
                onClick={() => changeTab(name)}
              >
                <Icon size={19} />
                <span>{name}</span>
                {name === "Revision" && due.length > 0 && (
                  <small>{due.length}</small>
                )}
              </button>
            </React.Fragment>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {settings.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="grow">
              <b>{settings.name}</b>
              <p className="profile-email" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </aside>
      {drawer && (
        <div className="mobile-backdrop" onClick={() => setDrawer(false)} />
      )}
      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open menu"
              onClick={() => setDrawer(true)}
            >
              <Menu size={23} />
            </button>
            <strong className="mobile-name">StudyDesk.</strong>
          </div>
          <div className="header-actions">
            <span className={"sync " + (saveState === "Saved" ? "synced" : "")}>
              {saveState}
            </span>
            {(tab !== "Overview" || timer) && (
              <button className="timer-pill" onClick={() => setTimerOpen(true)}>
                <Clock size={17} />
                {timer ? timerText : "Study timer"}
              </button>
            )}
          </div>
        </header>
        <div className="content">
          {failed && (
            <div className="sd-problem" role="alert">
              {failed}
              <div className="row-actions">
                <button className="button" onClick={exportData}>
                  Export unsaved work
                </button>
                <button
                  className="button"
                  onClick={() => setData((s) => ({ ...s }))}
                >
                  Retry save
                </button>
                <button className="button" onClick={() => location.reload()}>
                  Reload
                </button>
              </div>
            </div>
          )}
          {pages[tab]()}
        </div>
        <footer>
          StudyDesk · Independent personal study workspace{" "}
          <span>Asia/Kolkata</span>
        </footer>
      </main>
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>{modal.title}</h2>
              <IconButton title="Close" onClick={() => setModal(null)}>
                <X size={22} />
              </IconButton>
            </div>
            <form onSubmit={saveRow}>
              <div className="modal-body form-grid">
                {fields(modal.kind).map((field) => (
                  <label
                    key={field.key}
                    className={
                      field.type === "textarea"
                        ? "wide"
                        : field.type === "checkbox"
                          ? "checkbox-label"
                          : ""
                    }
                  >
                    {field.type !== "checkbox" && field.label}
                    {field.options ? (
                      <select
                        value={modal.row[field.key] || field.options[0]}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            row: { ...modal.row, [field.key]: e.target.value },
                          })
                        }
                      >
                        {field.options.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        rows={4}
                        required={field.required}
                        value={modal.row[field.key] || ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            row: { ...modal.row, [field.key]: e.target.value },
                          })
                        }
                      />
                    ) : field.type === "checkbox" ? (
                      <>
                        <input
                          type="checkbox"
                          checked={!!modal.row[field.key]}
                          onChange={(e) =>
                            setModal({
                              ...modal,
                              row: {
                                ...modal.row,
                                [field.key]: e.target.checked,
                              },
                            })
                          }
                        />
                        {field.label}
                      </>
                    ) : (
                      <input
                        type={
                          field.type === "decimal"
                            ? "number"
                            : field.type || "text"
                        }
                        step={field.type === "decimal" ? "any" : undefined}
                        min={
                          ["decimal", "number"].includes(field.type || "")
                            ? 0
                            : undefined
                        }
                        required={field.required}
                        value={modal.row[field.key] ?? ""}
                        onChange={(e) =>
                          setModal({
                            ...modal,
                            row: {
                              ...modal.row,
                              [field.key]: ["number", "decimal"].includes(
                                field.type || "",
                              )
                                ? Number(e.target.value)
                                : e.target.value,
                            },
                          })
                        }
                      />
                    )}
                  </label>
                ))}
              </div>
              {modal.kind === "mocks" && (
                <div className="score-preview">
                  Calculated net score:{" "}
                  <strong>
                    {score(modal.row)} / {modal.row.max}
                  </strong>
                </div>
              )}
              <div className="modal-footer">
                <Button onClick={() => setModal(null)}>Cancel</Button>
                <Button kind="primary" type="submit">
                  Save
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
      {timerOpen && (
        <div className="modal-backdrop" onClick={() => setTimerOpen(false)}>
          <section
            className="modal small-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>Study timer</h2>
              <IconButton title="Close" onClick={() => setTimerOpen(false)}>
                <X size={22} />
              </IconButton>
            </div>
            <div className="modal-body">
              <div className="timer-display">{timerText}</div>
              {timer ? (
                <>
                  <p className="muted text-center">
                    {timer.subject} · {timer.running ? "Running" : "Paused"}
                  </p>
                  <div className="timer-controls">
                    <Button onClick={timerToggle}>
                      {timer.running ? <Pause size={18} /> : <Play size={18} />}{" "}
                      {timer.running ? "Pause" : "Resume"}
                    </Button>
                    <Button kind="primary" onClick={stopTimer}>
                      <StopCircle size={18} /> Save session
                    </Button>
                    <Button
                      onClick={() => {
                        if (confirm("Reset active timer without saving?"))
                          update((s) => ({ ...s, timer: null }));
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <label>
                    Subject
                    <select ref={timerSubject}>
                      <option>General</option>
                      {subjects.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Link to today's task
                    <select ref={timerTask}>
                      <option value="">No linked task</option>
                      {data.tasks
                        .filter((t) => t.date === date)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.start} {t.title}
                          </option>
                        ))}
                    </select>
                  </label>
                  <Button kind="primary" onClick={startTimer}>
                    <Play size={17} /> Start timer
                  </Button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <CircleHelp size={19} />
          {toast}
          <IconButton title="Dismiss" onClick={() => setToast("")}>
            <X size={16} />
          </IconButton>
        </div>
      )}
    </div>
  );
}
