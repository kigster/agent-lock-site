import { CodeFrame } from "./code-frame";
import { highlight } from "./highlight";
import type { Language } from "./highlight";

/** A highlighted source sample. Rendered on the server; ships no highlighter. */
export async function CodeBlock({
  code,
  language,
  title,
  className,
}: {
  code: string;
  language: Language;
  title: string;
  className?: string;
}) {
  const html = await highlight(code, language);

  return (
    <CodeFrame title={title} copy={code} className={className}>
      {/* The HTML is Shiki's rendering of a string literal from this repository. */}
      <div className="code-html" dangerouslySetInnerHTML={{ __html: html }} />
    </CodeFrame>
  );
}
