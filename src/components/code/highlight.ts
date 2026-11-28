import { cacheLife } from "next/cache";
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import type { HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

export type Language = "ruby" | "markdown" | "yaml";

// Colours come from CSS variables (see `.code-html` in globals.css), so one
// rendering serves both themes and no highlighter ships to the browser.
const theme = createCssVariablesTheme({ name: "site", variablePrefix: "--shiki-", fontStyle: true });

let highlighter: Promise<HighlighterCore> | undefined;

// Built once per server process: the grammars are the expensive part.
function sharedHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [theme],
    langs: [import("shiki/dist/langs/ruby.mjs"), import("shiki/dist/langs/markdown.mjs"), import("shiki/dist/langs/yaml.mjs")],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

/** @returns the code as highlighted HTML, built at render time on the server */
export async function highlight(code: string, language: Language): Promise<string> {
  "use cache";
  cacheLife("max");

  const shiki = await sharedHighlighter();
  return shiki.codeToHtml(code, { lang: language, theme: "site" });
}
