import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";
import { FONTS, TYPE_SCALE } from "@/lib/design";
import type { FontFamily, TypeStep } from "@/lib/design";

// Written out in full so Tailwind finds each class in the source.
const FACE: Record<FontFamily["name"], string> = {
  sans: "font-sans",
  condensed: "font-condensed font-semibold",
  mono: "font-mono",
};

const SAMPLE: Record<string, string> = {
  display: "Share",
  headline: "A refusal says who",
  numeral: "1 2 3",
  title: "Scopes are globs",
  lede: "An agent runs alock acquire before it writes.",
  body: "If somebody is already working there, the reply names them and what they are doing.",
  note: "A live holder’s lock is never cleared, however old.",
  code: '$ alock acquire "lib/billing/**" "rewriting the invoices"',
  micro: "dispatcher",
};

function Specimen({ step }: { step: TypeStep }) {
  return (
    <li className="grid gap-x-8 gap-y-2 border-t border-hairline py-6 md:grid-cols-[13rem_1fr] md:items-baseline">
      <div>
        <p className="font-mono text-code">text-{step.name}</p>
        <p className="font-mono text-code text-soft">{step.size}</p>
        <p className="mt-1 text-note text-soft">{step.role}</p>
      </div>
      <p
        className={`overflow-hidden ${FACE[step.family]}`}
        style={{ fontSize: step.size, lineHeight: step.leading ?? 1.2, letterSpacing: step.tracking }}
      >
        {SAMPLE[step.name]}
      </p>
    </li>
  );
}

export function Type() {
  return (
    <Section
      id="type"
      title="Type"
      lede={
        <p>
          Three families, each with one job, and nine sizes. A size is named for what it is used for, so{" "}
          <C>text-note</C> and never <C>text-[0.9375rem]</C>.
        </p>
      }
    >
      <dl className="grid gap-x-10 gap-y-8 md:grid-cols-3" data-testid="fonts">
        {FONTS.map((font) => (
          <div key={font.name} className="border-t-2 border-brand pt-4">
            <dt className={`text-title leading-none ${FACE[font.name]}`}>{font.family}</dt>
            <dd className="mt-2 text-note text-soft">{font.role}</dd>
          </div>
        ))}
      </dl>

      <ol className="mt-16" data-testid="type-scale">
        {TYPE_SCALE.map((step) => (
          <Specimen key={step.name} step={step} />
        ))}
      </ol>
    </Section>
  );
}
