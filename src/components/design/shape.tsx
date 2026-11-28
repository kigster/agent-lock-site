import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";
import { CONTAINERS, RADII, SECTION_FADE } from "@/lib/design";

const SPACING = [
  { term: "The step", detail: "Tailwind’s scale, where 1 is 0.25rem. No spacing token is added on top of it." },
  { term: "Between sections", detail: "py-20, and py-28 from the sm breakpoint. The Section component sets it." },
  { term: "The gutter", detail: "px-5, and px-8 from the sm breakpoint. The Container element sets it." },
  { term: "Breakpoints", detail: "sm at 40rem, md at 48rem, lg at 64rem. Columns appear at lg; nothing depends on xl." },
] as const;

export function Shape() {
  return (
    <Section
      id="shape"
      title="Shape and space"
      lede={
        <p>
          Four corner radii and two widths. The larger the thing, the rounder its corner, and nothing is round except
          the paint stripes in the demo. Two things move by themselves: the terminal cursor, and in the dark theme a
          faint field of stars behind the page. Picking a section from the navigation does not scroll: the page fades
          out over {SECTION_FADE.out}ms and the section fades in over {SECTION_FADE.in}ms. All three hold still for a
          visitor who asks for less motion.
        </p>
      }
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-testid="radii">
        {RADII.map((radius) => (
          <li key={radius.name}>
            <span className="block h-24 border-2 border-soft bg-plate" style={{ borderRadius: radius.value }} aria-hidden="true" />
            <p className="mt-3 font-mono text-code">
              rounded-{radius.name} <span className="text-soft">{radius.value}</span>
            </p>
            <p className="mt-1 text-note text-soft">{radius.role}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <div>
          <h3 className="text-title">Widths</h3>
          <dl className="mt-5 grid gap-5">
            {CONTAINERS.map((container) => (
              <div key={container.name} className="grid gap-x-6 gap-y-1 sm:grid-cols-[13rem_1fr]">
                <dt className="font-mono text-code">
                  max-w-{container.name} <span className="text-soft">{container.value}</span>
                </dt>
                <dd className="text-note text-soft">{container.role}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="text-title">Spacing</h3>
          <dl className="mt-5 grid gap-4 text-note">
            {SPACING.map((item) => (
              <div key={item.term}>
                <dt className="inline font-semibold">{item.term}.</dt> <dd className="inline text-soft">{item.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-note text-soft">
            A dimension that belongs to one component, such as a row height, may be written in place: <C>h-[22rem]</C>.
          </p>
        </div>
      </div>
    </Section>
  );
}
