import { classifyLine, splitComment } from "@/lib/transcript/classify";

/** One line of an alock session, coloured by what it means. */
export function TranscriptLine({ line }: { line: string }) {
  const kind = classifyLine(line);

  if (kind === "command") {
    const { code, comment } = splitComment(line.slice(2));
    return (
      <div className="line-command">
        <span className="select-none text-soft">$ </span>
        {code}
        {comment ? <span className="line-comment">{comment}</span> : null}
      </div>
    );
  }

  return <div className={`line-${kind}`}>{line || " "}</div>;
}
