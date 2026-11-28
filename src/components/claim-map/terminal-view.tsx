"use client";

import { useEffect, useRef } from "react";
import { TranscriptLine } from "@/components/code/transcript-line";
import type { Entry } from "@/lib/demo";

function ExitCode({ code }: { code: 0 | 1 }) {
  return (
    <span
      className={`ml-auto shrink-0 pl-4 text-[0.75rem] ${code === 0 ? "text-go" : "text-alarm"}`}
      aria-label={`exit code ${code}`}
    >
      exit {code}
    </span>
  );
}

function EntryView({ entry }: { entry: Entry }) {
  const isComment = entry.exit === null;

  return (
    <div className="mb-3" data-exit={entry.exit ?? undefined}>
      <div className="flex items-start">
        <div className="min-w-0 break-words">
          <TranscriptLine line={isComment ? entry.command : `$ ${entry.command}`} />
        </div>
        {entry.exit === null ? null : <ExitCode code={entry.exit} />}
      </div>
      {entry.lines.map((line, index) => (
        <div key={index} className="whitespace-pre-wrap break-words">
          <TranscriptLine line={line} />
        </div>
      ))}
    </div>
  );
}

/** The session so far, with the command being typed on the last line. */
export function TerminalView({ entries, typing }: { entries: Entry[]; typing: string }) {
  const log = useRef<HTMLDivElement>(null);

  // Keep the newest line in view by scrolling the log itself, never the page.
  useEffect(() => {
    const element = log.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [entries.length, typing]);

  return (
    <div
      ref={log}
      role="log"
      aria-label="alock session"
      tabIndex={0}
      className="h-[22rem] overflow-y-auto px-5 py-4 font-mono text-[0.8125rem] leading-[1.65] sm:absolute sm:inset-0 sm:h-auto"
    >
      {entries.map((entry) => (
        <EntryView key={entry.id} entry={entry} />
      ))}
      <div className="line-command" aria-hidden="true">
        <span className="select-none text-soft">$ </span>
        {typing}
        <span className="cursor" />
      </div>
    </div>
  );
}
