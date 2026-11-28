// The design system's rules about class names and colours, as lint errors.
// See /design on the site, and docs/design-system.md.

const FORBIDDEN = [
  {
    pattern: /(?<![\w-])text-\[/,
    message: "Use a step of the type scale (text-note, text-code, ...) or a colour token, not an arbitrary text-[...] value.",
  },
  {
    pattern: /(?<![\w-:])rounded(-(sm|md|lg|xl|2xl|3xl|\[[^\]]*\]))?(?![\w-])|:rounded(-(sm|md|lg|xl|2xl|3xl))?(?![\w-])/,
    message: "Use rounded-control, rounded-link, rounded-panel or rounded-stage.",
  },
  {
    pattern: /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])/,
    message: "Use a colour token. A new colour starts as a swatch in src/lib/design/palette.ts.",
  },
];

function check(context, node, text) {
  for (const { pattern, message } of FORBIDDEN) {
    if (pattern.test(text)) context.report({ node, message });
  }
}

/** @type {import("eslint").Rule.RuleModule} */
const tokensOnly = {
  meta: {
    type: "problem",
    docs: { description: "Colours, text sizes and corner radii come from the design tokens." },
    schema: [],
  },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value === "string") check(context, node, node.value);
      },
      TemplateElement(node) {
        check(context, node, node.value.raw);
      },
    };
  },
};

const plugin = { rules: { "tokens-only": tokensOnly } };

export default plugin;
