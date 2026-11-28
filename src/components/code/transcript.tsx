import { classifyLine } from "@/lib/transcript/classify";
import { CodeFrame } from "./code-frame";
import { TranscriptLine } from "./transcript-line";

// What Copy takes from a session: the commands, without prompts or output.
function commandsOnly(lines: string[]): string {
  return lines
    .filter((line) => classifyLine(line) === "command")
    .map((line) => line.slice(2))
    .join("\n");
}

/** A terminal session, written as it would appear: `$ ` before each command. */
export function Transcript({ session, title, className }: { session: string; title: string; className?: string }) {
  const lines = session.split("\n");

  return (
    <CodeFrame title={title} copy={commandsOnly(lines)} className={className}>
      <pre className="overflow-x-auto px-5 py-4 text-[0.8125rem] leading-[1.7]">
        {lines.map((line, index) => (
          <TranscriptLine key={index} line={line} />
        ))}
      </pre>
    </CodeFrame>
  );
}
