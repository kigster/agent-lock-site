# Decisions on what's new

## Decisions

- **A release that breaks compatibility gets its own page.** agent-lock 5.0.0 is not backward compatible with 4.x, so `/whats-new` ("What's New in 5.0") is a section like the others: its own route, title, description, canonical URL and sitemap entry.
- **It sits first behind Details, not on the bar.** The bar keeps its four items (see [decisions-on-navigation.md](decisions-on-navigation.md)), so the bar never wraps. Prominence comes from the hero instead.
- **The hero announces it.** Under the API Reference and GitHub links, one short paragraph names the 5.0 headline changes, says that on a shared Redis 5.0 does not see 4.x locks (on the file store a 4.x lock still blocks its own checkout), names the one 5.0.1 change a script must handle (a bare `renew` that renews nothing exits 1), and links to `/whats-new` and to the changelog. It shares the links' place in the hero's opening fade, so the fade keeps its seven steps.
- **The install page points upgraders at it**, beside the note that the skill needs `alock skills install --overwrite`.
- **What the page holds:**
  - the changelog (`SITE.changelog`) and the GitHub release (`SITE.release`, built from `SITE.version`) as its two prominent links, in the lede;
  - the current patch release first, under its own heading (`#in-5-0-1`): what it changes, in ruled lists of three, then what a script can notice, as numbered steps beside real transcripts;
  - then the 5.0.0 content (`#in-5-0-0`), corrected in place wherever a patch changed what it describes;
  - the headline changes, in two ruled lists of three: how a lock lives and ends, then new commands and Windows;
  - real `alock` transcripts of `renew` and of an `AMBIGUOUS` break;
  - the upgrade from 4.x as six numbered steps beside a transcript of it;
  - the bugs fixed, one line each, then the changelog link again.
- **Every claim comes from the gem.** The page restates the 5.0.0 and 5.0.1 sections of `CHANGELOG.md`; transcripts are what the current release of `alock` printed in a throwaway repository, with the host and paths made fictional. A transcript a patch prints differently is captured again.
- **A patch release adds a section on top.** Its changes go above the major's, and the page keeps the major's label ("What's New in 5.0").
- **The next major replaces it.** When 6.0 ships, this page is rewritten for 6.0, at the same path. It is not a release archive: the changelog is.
- **`SITE.version` is the release the site describes.** It feeds the structured data's `softwareVersion` and the release link. The header's version badge still comes from RubyGems.
