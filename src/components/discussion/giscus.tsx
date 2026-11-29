"use client";

import { useEffect, useRef } from "react";

/**
 * Where the comments live: the General category of the repository's GitHub
 * Discussions, read and written through giscus (giscus.app), as on
 * makeabox.io. Every comment on this page goes into one discussion, titled by
 * `term`. With "specific" mapping and no term, giscus titles the discussion
 * "undefined", which is how makeabox.io got two of them.
 */
export const GISCUS = {
  repo: "kigster/agent-lock",
  repoId: "R_kgDOUUCbuw",
  category: "General",
  categoryId: "DIC_kwDOUUCbu84DMOQr",
  term: "agent-lock: discussion",
} as const;

const ORIGIN = "https://giscus.app";

/** giscus's own theme for each of the site's. */
const THEMES = { dark: "dark_protanopia", light: "light" } as const;

function siteTheme(): keyof typeof THEMES {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/**
 * The giscus thread. Its script is added once, after hydration; it loads the
 * iframe lazily, so nothing is fetched until the Discussion page is shown.
 * When the reader switches theme, the thread follows without reloading.
 */
export function Giscus() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root || root.childElementCount > 0) return;

    const script = document.createElement("script");
    script.src = `${ORIGIN}/client.js`;
    script.async = true;
    script.crossOrigin = "anonymous";
    Object.entries({
      repo: GISCUS.repo,
      repoId: GISCUS.repoId,
      category: GISCUS.category,
      categoryId: GISCUS.categoryId,
      mapping: "specific",
      term: GISCUS.term,
      strict: "1",
      reactionsEnabled: "1",
      emitMetadata: "0",
      inputPosition: "top",
      theme: THEMES[siteTheme()],
      lang: "en",
      loading: "lazy",
    }).forEach(([key, value]) => {
      script.dataset[key] = value;
    });
    root.append(script);

    const follow = new MutationObserver(() => {
      const frame = root.querySelector<HTMLIFrameElement>("iframe.giscus-frame");
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: THEMES[siteTheme()] } } }, ORIGIN);
    });
    follow.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => follow.disconnect();
  }, []);

  return <div ref={host} className="giscus" data-testid="giscus" />;
}
