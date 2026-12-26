"use client";

import { type KeyboardEvent, type PointerEvent, useState } from "react";
import { ACTIVITY_TYPES } from "@/lib/github";
import type { Quarter, Timeline } from "@/lib/timeline";

const PLOT_HEIGHT = 168;
const LANE_HEIGHT = 48;

const format = (n: number) => n.toLocaleString("en-US");

/** Like `format`, but 10K for 10,000, so labels fit beside the axis. */
const formatTick = (n: number, top: number) =>
  top < 10_000
    ? format(n)
    : n.toLocaleString("en-US", { notation: "compact" });

/** Round tick values from 0 to at least `max`. */
function ticksFor(max: number) {
  const rough = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  const top = Math.ceil(Math.max(max, 4) / step);
  return Array.from({ length: top + 1 }, (_, i) => i * step);
}

function Column({ quarter, scale }: { quarter: Quarter; scale: number }) {
  const segments = ACTIVITY_TYPES.filter((t) => quarter[t.key] > 0);
  return (
    <div className="flex h-full flex-col-reverse">
      {segments.map(({ key, color }, i) => {
        const height = quarter[key] * scale;
        return (
          <div
            key={key}
            className={i === segments.length - 1 ? "rounded-t-[3px]" : ""}
            style={{
              height,
              backgroundColor: color,
              // Separates segments, unless the gap would hide a small one.
              borderBottom:
                i > 0 && height >= 4 ? "2px solid var(--surface)" : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

/** Quarterly GitHub activity stacked by type, above jobs on the same axis. */
export function ActivityTimeline({ startYear, quarters, jobs }: Timeline) {
  const [active, setActive] = useState<number | null>(null);
  const last = quarters.length - 1;
  const ticks = ticksFor(Math.max(...quarters.map((q) => q.total)));
  const scale = PLOT_HEIGHT / ticks[ticks.length - 1];
  const left = (quarter: number) => `${(quarter / quarters.length) * 100}%`;
  const lanes = Math.max(0, ...jobs.map((j) => j.lane + 1));
  const years = Math.ceil(quarters.length / 4);
  const yearStep = years > 12 ? 2 : 1;

  const jobsAt = (i: number) => jobs.filter((j) => j.start <= i && i < j.end);
  const describe = (i: number) =>
    [
      quarters[i].label,
      ...ACTIVITY_TYPES.map((t) => `${t.label} ${format(quarters[i][t.key])}`),
      ...jobsAt(i).map((j) => `${j.title} at ${j.company}`),
    ].join(", ");

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const i = Math.floor(
      ((event.clientX - box.left) / box.width) * quarters.length,
    );
    setActive(Math.min(last, Math.max(0, i)));
  }

  function onKeyDown(event: KeyboardEvent) {
    const from = active ?? last;
    const to = {
      ArrowLeft: from - 1,
      ArrowDown: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from + 1,
      PageDown: from - 4,
      PageUp: from + 4,
      Home: 0,
      End: last,
    }[event.key];
    if (event.key === "Escape") setActive(null);
    if (to === undefined) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(0, to)));
  }

  return (
    <div className="text-sm">
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1">
        {ACTIVITY_TYPES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-xs"
              style={{ backgroundColor: color }}
            />
            {label}
            <span className="text-muted tabular-nums">
              {format(quarters.reduce((sum, q) => sum + q[key], 0))}
            </span>
          </li>
        ))}
      </ul>

      <div className="overflow-x-auto pt-2 pb-1">
        <div className="min-w-2xl pr-2 pl-12">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Quarter"
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={active ?? last}
            aria-valuetext={describe(active ?? last)}
            className="relative"
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((i) => i ?? last)}
            onBlur={() => setActive(null)}
            onKeyDown={onKeyDown}
          >
            <div className="relative" style={{ height: PLOT_HEIGHT }}>
              {ticks.map((tick) => (
                <div
                  key={tick}
                  className="absolute inset-x-0 border-t border-line"
                  style={{ bottom: tick * scale - 1 }}
                >
                  <span className="absolute right-full mr-2 -translate-y-1/2 text-xs text-muted tabular-nums">
                    {formatTick(tick, ticks[ticks.length - 1])}
                  </span>
                </div>
              ))}
            </div>

            {/* Job starts and the selected quarter run through both rows. */}
            {jobs.map((job) => (
              <div
                key={`${job.start}-${job.lane}`}
                className="absolute inset-y-0 border-l border-muted/50"
                style={{ left: left(job.start) }}
              />
            ))}
            {active !== null && (
              <div
                className="absolute inset-y-0 bg-muted/15"
                style={{ left: left(active), width: left(1) }}
              />
            )}

            <div
              className="absolute inset-x-0 top-0"
              style={{ height: PLOT_HEIGHT }}
            >
              {quarters.map((quarter, i) => (
                <div
                  key={quarter.label}
                  className="absolute inset-y-0 px-px"
                  style={{ left: left(i), width: left(1) }}
                >
                  <div className="mx-auto h-full max-w-6">
                    <Column quarter={quarter} scale={scale} />
                  </div>
                </div>
              ))}
            </div>

            <div className="relative h-7 text-xs text-muted tabular-nums">
              {Array.from({ length: Math.ceil(years / yearStep) }, (_, i) => (
                <span
                  key={i}
                  className="absolute top-1.5 pl-1"
                  style={{ left: left(i * yearStep * 4) }}
                >
                  {startYear + i * yearStep}
                </span>
              ))}
            </div>

            <div className="relative" style={{ height: lanes * LANE_HEIGHT }}>
              {jobs.map((job) => (
                <div
                  key={`${job.start}-${job.lane}`}
                  className="absolute pr-0.5"
                  style={{
                    left: left(job.start),
                    width: left(job.end - job.start),
                    top: job.lane * LANE_HEIGHT,
                    height: LANE_HEIGHT - 2,
                  }}
                >
                  <div className="@container h-full rounded bg-track">
                    {/* Blocks too narrow for text rely on the tooltip and table. */}
                    <div className="hidden px-2 py-1 leading-tight @min-[7rem]:block">
                      <p className="truncate font-bold">{job.title}</p>
                      <p className="truncate text-xs text-muted">
                        {job.company}, {job.years}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {active !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 w-56 rounded-md border border-line bg-surface px-3 py-2 shadow-md"
                style={
                  active < quarters.length / 2
                    ? { left: left(active + 1), marginLeft: 8 }
                    : { right: left(quarters.length - active), marginRight: 8 }
                }
              >
                <p className="mb-1 font-bold">{quarters[active].label}</p>
                <ul>
                  {ACTIVITY_TYPES.map(({ key, label, color }) => (
                    <li key={key} className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="h-0.5 w-3"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-muted">{label}</span>
                      <span className="ml-auto font-bold tabular-nums">
                        {format(quarters[active][key])}
                      </span>
                    </li>
                  ))}
                </ul>
                {jobsAt(active).map((job) => (
                  <p
                    key={`${job.start}-${job.lane}`}
                    className="mt-1.5 border-t border-line pt-1.5"
                  >
                    {job.title}
                    <span className="block text-xs text-muted">
                      {job.company}, {job.years}
                    </span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {jobs.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          Job dates are known only to the year, so each block starts in January.
        </p>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-accent">View as a table</summary>
        <div className="mt-2 max-h-80 overflow-auto">
          <table className="w-full min-w-xl text-left tabular-nums">
            <thead className="sticky top-0 bg-surface">
              <tr>
                <th className="py-1 pr-4">Quarter</th>
                {ACTIVITY_TYPES.map((t) => (
                  <th key={t.key} className="py-1 pr-4 text-right">
                    {t.label}
                  </th>
                ))}
                <th className="py-1">Job</th>
              </tr>
            </thead>
            <tbody>
              {quarters
                .map((quarter, i) => (
                  <tr key={quarter.label} className="border-t border-line">
                    <th className="py-1 pr-4 font-normal">{quarter.label}</th>
                    {ACTIVITY_TYPES.map((t) => (
                      <td key={t.key} className="py-1 pr-4 text-right">
                        {format(quarter[t.key])}
                      </td>
                    ))}
                    <td className="py-1">
                      {jobsAt(i)
                        .map((j) => `${j.title}, ${j.company}`)
                        .join("; ")}
                    </td>
                  </tr>
                ))
                .reverse()}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
