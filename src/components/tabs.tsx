"use client";

import { type KeyboardEvent, type ReactNode, useId, useState } from "react";

/** Shows one panel at a time, starting with the first. */
export function Tabs({
  labelledBy,
  tabs,
}: {
  /** Id of the heading that names the group. */
  labelledBy: string;
  tabs: { label: string; content: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  const id = useId();

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const to = {
      ArrowLeft: (selected - 1 + tabs.length) % tabs.length,
      ArrowRight: (selected + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setSelected(to);
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [to].focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-labelledby={labelledBy}
        className="mb-4 flex shrink-0 gap-6 border-b border-line"
        onKeyDown={onKeyDown}
      >
        {tabs.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === selected}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
            className="-mb-px cursor-pointer border-b-2 border-transparent pb-2 text-lg font-bold text-muted hover:text-ink aria-selected:border-accent aria-selected:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ label, content }, i) => (
        <div
          key={label}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          tabIndex={0}
          hidden={i !== selected}
          className="lg:min-h-0 lg:overflow-y-auto"
        >
          {content}
        </div>
      ))}
    </>
  );
}
