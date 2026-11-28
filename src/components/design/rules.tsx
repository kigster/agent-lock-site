import { Section } from "@/components/layout/section";
import { C, DataTable } from "@/components/ui";

/* eslint-disable design/tokens-only -- these rows name the very classes the rule rejects */
const RULES = [
  { rule: "A colour comes from a token", how: "ESLint rejects a hex value in a component" },
  { rule: "A text size comes from the scale", how: "ESLint rejects text-[…]" },
  { rule: "A corner is control, link, panel or stage", how: "ESLint rejects rounded, rounded-lg and rounded-[…]" },
  { rule: "Text reaches 4.5 to 1 on every surface, in both themes", how: "A unit test measures every token" },
  { rule: "The stylesheet matches the tokens", how: "A unit test compares tokens.css with what the source generates" },
  { rule: "The favicon uses the brand colours", how: "A unit test reads the colours out of icon.svg" },
  { rule: "Headings are Barlow Condensed at 600", how: "A Cypress test reads the computed style" },
] as const;
/* eslint-enable design/tokens-only */

export function Rules() {
  return (
    <Section
      id="rules"
      title="Rules, and what enforces them"
      lede={
        <p>
          A rule that only a document states gets broken. Each of these fails <C>just lint</C> or <C>just test</C>, so
          the page you are reading cannot drift from the code that draws it.
        </p>
      }
    >
      <DataTable
        columns={[
          { key: "rule", header: "Rule" },
          { key: "how", header: "Enforced by" },
        ]}
        rows={RULES}
      />
      <p className="mt-8 max-w-measure text-note text-soft">
        To change a token, edit <C>src/lib/design</C> and run <C>just tokens</C>. To add an element, add it to{" "}
        <C>src/components/ui</C>, export it from the facade, and show it on this page.
      </p>
    </Section>
  );
}
