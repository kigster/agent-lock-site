# Decisions on the hero

## Decisions

- **The headline spans the content.** The animated letters run the full width of the content area; the copy sits under them, 72px below.
- **The rest waits for the headline, once.** On a visit that starts at `/`, everything under the headline (tagline, lede, the second paragraph, the install command, the links, the claim map and the footer) is hidden until the headline's first check mark. Then the blocks fade in, 600ms each, 200ms apart, in that order.
  - A script before first paint sets `data-intro="pending"` on `<html>`; the headline sets it to `done`. CSS fades `.reveal` with a transition delayed by `--reveal` × 200ms, so it never replays.
  - It plays once per page load. Coming back to `/` from another page does not replay it.
  - Nothing is held back when the visit starts on another page, under `prefers-reduced-motion`, or without JavaScript. Should the headline never finish (a tab opened in the background), the copy appears after 8 seconds.
- **The footer's licence line starts with the horizontal logo**, set as the sentence's first word, its letters on the line's baseline: "agent-lock Copyright © 2026 Konstantin Gredeskoul, distributed under MIT license." The name links to kig.re. The footer is centred at every width: this line, then the project links under it.

```mermaid
sequenceDiagram
  participant B as Boot script
  participant H as Headline
  participant C as Copy and footer
  B->>C: data-intro=pending, opacity 0
  H->>H: types the headline
  H->>C: first check mark, data-intro=done
  C->>C: fade in, 200ms apart
  B-->>C: or after 8s, done anyway
```
