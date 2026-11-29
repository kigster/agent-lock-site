# Decisions on the machines animation

An animated diagram, in the style of the sopsy-cli.dev hero, that shows one repository developed in parallel on two machines, each cloned into a different folder, sharing one Redis.

## The story

```mermaid
sequenceDiagram
    participant M1 as Machine 1: laptop<br/>/Users/turing/shop (agent backend-builder)
    participant R as One Redis<br/>alock-v4-acme/shop
    participant M2 as Machine 2: build box<br/>/home/hopper/shop (harness)
    M1->>R: ❶ alock acquire "lib/billing/**"
    R-->>M1: ❷ ACQUIRED
    M2->>R: ❸ alock show repo
    R-->>M2: ❹ one lock, held by backend-builder
    M2->>R: ❺ alock acquire "lib/billing/**"
    R-->>M2: ❻ REFUSED, HELD by backend-builder
    Note over M2: ❼ waiting: until … do sleep 30; done, retry count ticks
    M1->>R: ❽ alock release "lib/billing/**"
    M2->>R: ❾ the next retry: ACQUIRED, the harness starts its agent
```

## Decisions

- **Machine 2 is a harness, the parent process.** It runs `alock acquire` from the CLI before it starts its own agent.
- **The waiting is the harness's own loop, shown as a real command:** `until alock acquire "lib/billing/**"; do sleep 30; done`, with a "waiting" badge and a retry counter. `alock` itself never blocks: a refusal returns at once with exit 1, and the gem has no `--wait`.
- **The story completes, then loops.** Machine 1 releases, Machine 2's next retry is `ACQUIRED`, and the animation starts again from an empty Redis.
- **Placement:** it is the "How it works" page (`/how-it-works`). The refusal transcript that used to sit there is now "Many machines".
- **Form:** an inline SVG in the sopsy style, with Machine 1, Redis and Machine 2 as nodes and a packet travelling along each step's arrow. Each machine card shows its host, path, runner and a badge with its lock state. Above the graph sit three act tabs (Claim, Refused, Hand-over, lighting as each act's first step starts; a pick jumps to it) with the pause/play pill at the row's right end, then the step caption as a full-width pill in the step's colour, at weight 600. Below the graph sit prev/next and the step count, then one terminal per machine, labelled `host:path`.
  - The three boxes fill with the `node` token, a shade off their plate; in the light theme they cast a `0 10px 20px` 50% black shadow.
  - The terminals span the full width, under the graph rather than inside the cards, because the `show repo` table is about 135 characters wide and fits nowhere narrower.
  - Side by side at 1024px and wider; stacked vertically below that, with requests on the left rail and replies on the right.
- **Every arrow carries its step number in dingbat digits:** ❶ ❷ ❸ ❹ ❺ ❻ ❼ ❽ ❾.
- **Colour tells the outcome.** The arrow label, the terminal lines and the caption of each step share one colour:
  - green (`--go`): ❶ ❷ Machine 1 acquires, and ❾ Machine 2's retry acquires;
  - red (`--alarm`): ❺ ❻ Machine 2 is refused, and ❼ the retry loop while it is still refused;
  - neutral ink: ❸ ❹ `show repo` and ❽ release.
  Both tokens already pass contrast in the light and dark themes.
- **Playback:** it autoplays when scrolled into view and loops, at `PACE` 0.5 (twice the speed the captions were timed for). It pauses on focus, not on hover, so it plays on under the pointer. The pause/play pill is red with a pause icon while playing and green with a play icon while paused. Under reduced motion it shows a static, numbered storyboard of every step. The caption is `aria-live`.
- **`alock show repo` runs on Machine 2**, which proves the lock crossed machines. It shows the full five-column table (Scope, Holder, Held, Alive, Release).
  - Each terminal's font shrinks until its widest line fits its width, so on a laptop the table fits outright.
  - The font stops at 6.5px. On a phone the terminal then scrolls inside itself; the page never scrolls sideways.
  - The table is set in Menlo, Consolas or DejaVu Sans Mono, because the site's mono face (and SF Mono) has no box-drawing glyphs.
- **The transcripts are real.** They are captured verbatim from `alock` 4.0.0 running against local Redis, with two clones in two temp folders, and stored in `src/lib` beside the other transcripts.
  - Each clone runs under its own hostname (`turing-laptop`, `hopper-buildbox`), set by a preloaded `Socket.gethostname` shim. Seen from Machine 2, the lock therefore reads the way it does across real machines: Alive is `unknown`, and Release ends in `# main on turing-laptop`.
  - Two edits: the temp folder path reads `/Users/turing/shop`, and the agent is named for its role, `backend-builder`. The table's borders are re-measured to fit.
- **Names:** `acme/shop` on `main`, `/Users/turing/shop` and `/home/hopper/shop`, scope `lib/billing/**`, agent `backend-builder`. Agents are named for their role, never a first name.
- **Build:** no new dependencies. A client component with inline SVG and CSS, and a timer-driven sequencer. The step list and its state machine live in `src/lib` with 100% Vitest coverage, and a Cypress spec covers step order, pause, the controls and reduced motion. It works in the light and dark themes and at phone width, where the machines stack vertically.
