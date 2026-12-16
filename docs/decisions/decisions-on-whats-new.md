# Decisions on what's new

## Decisions

- **A release that breaks compatibility gets its own page.** agent-lock 5.0.0 is not backward compatible with 4.x, so `/whats-new` ("What's New in 5.0") is a section like the others: its own route, title, description, canonical URL and sitemap entry.
- **It sits first behind Details, not on the bar.** The bar keeps its four items (see [decisions-on-navigation.md](decisions-on-navigation.md)), so the bar never wraps. Prominence comes from the hero instead.
- **The hero announces it.** Under the API Reference and GitHub links, one short paragraph names the headline changes, says that on a shared Redis 5.0 does not see 4.x locks (on the file store a 4.x lock still blocks its own checkout), and links to `/whats-new` and to the changelog. It shares the links' place in the hero's opening fade, so the fade keeps its seven steps.
- **The install page points upgraders at it**, beside the note that the skill needs `alock skills install --overwrite`.
- **What the page holds:**
  - the changelog (`SITE.changelog`) and the GitHub release (`SITE.release`, built from `SITE.version`) as its two prominent links, in the lede;
  - the headline changes, in two ruled lists of three: how a lock lives and ends, then new commands and Windows;
  - real `alock` 5.0.0 transcripts of `renew` and of an `AMBIGUOUS` break;
  - the upgrade from 4.x as five numbered steps beside a transcript of it;
  - the bugs fixed, one line each, then the changelog link again.
- **Every claim comes from the gem.** The page restates the 5.0.0 section of `CHANGELOG.md`; transcripts are what `alock` 5.0.0 printed in a throwaway repository, with the host and paths made fictional.
- **The next major replaces it.** When 6.0 ships, this page is rewritten for 6.0, at the same path. It is not a release archive: the changelog is.
- **`SITE.version` is the release the site describes.** It feeds the structured data's `softwareVersion` and the release link. The header's version badge still comes from RubyGems.
