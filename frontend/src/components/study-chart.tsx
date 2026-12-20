import {
  BarChart,
  Bar,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useState } from "react";
import { addDays } from "../data";
import type { Row } from "../data";
export function StudyChart({
  tasks,
  sessions,
}: {
  tasks: Row[];
  sessions: Row[];
}) {
  const [period, setPeriod] = useState("Monthly");
  const dates = new Map<
    string,
    { label: string; actual: number; planned: number }
  >();
  function add(date: string, actual: number, planned: number) {
    const label =
      period === "Daily"
        ? date
        : period === "Monthly"
          ? date.slice(0, 7)
          : addDays(
              date,
              -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7),
            );
    const item = dates.get(label) ?? { label, actual: 0, planned: 0 };
    item.actual += actual;
    item.planned += planned;
    dates.set(label, item);
  }
  tasks.forEach((t) =>
    add(t.date, Number(t.actual) || 0, Number(t.duration) || 0),
  );
  sessions.forEach((t) => {
    if (!t.task) add(t.date, Number(t.minutes) || 0, 0);
  });
  const hours = (x: number) => Math.round((x / 60) * 100) / 100;
  const data = [...dates.values()]
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((it) => ({
      ...it,
      actual: hours(it.actual),
      planned: hours(it.planned),
    }));
  return (
    <section className="panel pad">
      <div className="toolbar">
        <h3>Study time in hours</h3>
        <div className="segmented">
          {["Daily", "Weekly", "Monthly"].map((v) => (
            <button
              key={v}
              className={v === period ? "selected" : ""}
              aria-pressed={v === period}
              onClick={() => setPeriod(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <p className="muted">
        Green shows logged hours. Grey shows planned hours.
      </p>
      {data.length ? (
        <div style={{ height: 230, marginTop: 16, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" minTickGap={30} fontSize={12} />
              <YAxis width={42} fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
              <Bar
                dataKey="planned"
                name="Planned"
                fill="#aeb7ae"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="actual"
                name="Actual"
                fill="var(--accent)"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p>No entries for these dates.</p>
      )}
    </section>
  );
}
