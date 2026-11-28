import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";
import { COLORS, PALETTE, color, lowestContrast, requiredContrast } from "@/lib/design";
import type { ColorToken, Scheme } from "@/lib/design";

function Chip({ hex, label }: { hex: string; label: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="size-6 shrink-0 rounded-control border border-hairline" style={{ background: hex }} aria-hidden="true" />
      <span className="font-mono text-code">{label}</span>
    </span>
  );
}

// A ratio a token has to reach is shown with whether it does; the unit tests
// fail the build long before a "below" could appear here.
function Contrast({ token, scheme }: { token: ColorToken; scheme: Scheme }) {
  const lowest = lowestContrast(token, scheme);
  if (lowest === null) return <span className="text-soft">not measured</span>;

  const passes = lowest >= requiredContrast(token)!;
  return (
    <span className={passes ? "" : "text-alarm"}>
      {lowest.toFixed(1)} to 1{passes ? "" : ", below the minimum"}
    </span>
  );
}

function Palette() {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:grid-cols-6" data-testid="palette">
      {Object.entries(PALETTE).map(([name, hex]) => (
        <li key={name}>
          <span className="block h-14 rounded-panel border border-hairline" style={{ background: hex }} aria-hidden="true" />
          <p className="mt-2 font-mono text-code">{name}</p>
          <p className="font-mono text-code text-soft">{hex}</p>
        </li>
      ))}
    </ul>
  );
}

function Tokens() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[56rem] text-left text-note" data-testid="colour-tokens">
        <caption className="pb-3 text-left font-condensed text-title font-semibold leading-none">Semantic tokens</caption>
        <thead className="text-soft">
          <tr className="border-y border-hairline">
            {["Token", "Used for", "Light", "Dark", "Lowest contrast, light", "Lowest contrast, dark"].map((header) => (
              <th key={header} scope="col" className="py-2.5 pr-6 font-normal last:pr-0">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COLORS.map((token) => (
            <tr key={token.name} className="border-b border-hairline align-top">
              <th scope="row" className="whitespace-nowrap py-2.5 pr-6 font-mono text-code">
                {token.name}
              </th>
              <td className="py-2.5 pr-6 text-soft">{token.role}</td>
              <td className="py-2.5 pr-6">
                <Chip hex={color(token.name, "light")} label={token.light} />
              </td>
              <td className="py-2.5 pr-6">
                <Chip hex={color(token.name, "dark")} label={token.dark} />
              </td>
              <td className="whitespace-nowrap py-2.5 pr-6">
                <Contrast token={token} scheme="light" />
              </td>
              <td className="whitespace-nowrap py-2.5">
                <Contrast token={token} scheme="dark" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Colour() {
  return (
    <Section
      id="colour"
      title="Colour"
      lede={
        <>
          <p>
            The page is a pale grey in the light theme and almost black in the dark one. Red is the brand: the mark, the rules that give a
            section its structure, and a refusal. Mustard is for what you can act on, and for what is yours in the demo.
          </p>
          <p>
            A component never names a swatch. It uses a token such as <C>bg-plate</C> or <C>text-accent-ink</C>, and the
            token picks the swatch for the theme.
          </p>
        </>
      }
    >
      <h3 className="text-title">Palette</h3>
      <p className="mt-3 max-w-measure text-note text-soft">
        Every raw colour, written once in <C>src/lib/design/palette.ts</C>. A swatch that no token uses fails the tests.
      </p>
      <div className="mt-6">
        <Palette />
      </div>

      <div className="mt-16">
        <Tokens />
      </div>
      <p className="mt-4 max-w-measure text-note text-soft">
        Text has to reach 4.5 to 1 against every surface it can sit on, and the brand mark 3 to 1. The lowest of those
        is shown. Code wells are dark in both themes, so they are measured in the dark one.
      </p>
    </Section>
  );
}
