import { ACQUIRED_BY_AGENT, ACQUIRED_BY_HARNESS, REFUSED, RELEASED, SHOW_REPO } from "./capture";

export type MachineId = "m1" | "m2";
export type NodeId = MachineId | "redis";

/** What a step's colour says: green for a grant, red for a refusal, ink for neither. */
export type Tone = "go" | "alarm" | "neutral";

export type Machine = {
  id: MachineId;
  name: string;
  kind: string;
  host: string;
  path: string;
  /** Who runs alock there. */
  runner: string;
};

/** What each box in the graph says once a step has run. */
export type Scene = {
  /** Who Redis says holds lib/billing/**, if anyone. */
  holder: string | null;
  m1: Badge | null;
  m2: Badge | null;
};

export type Badge = { text: string; tone: Tone };

export type Step = {
  /** 1 to 9. */
  number: number;
  /** The dingbat digit, ❶ to ❾, that marks the step's arrow. */
  glyph: string;
  from: NodeId;
  to: NodeId;
  /** A word or two on the arrow. */
  label: string;
  tone: Tone;
  /** Whose terminal the step writes to. */
  machine: MachineId;
  lines: readonly string[];
  caption: string;
  scene: Scene;
  /** How long the step stays on screen while playing. */
  ms: number;
};

export const SCOPE = "lib/billing/**";

export const MACHINES: Record<MachineId, Machine> = {
  m1: {
    id: "m1",
    name: "Machine 1",
    kind: "a laptop",
    host: "turing-laptop",
    path: "/Users/turing/shop",
    runner: "agent backend-builder",
  },
  m2: {
    id: "m2",
    name: "Machine 2",
    kind: "a build box",
    host: "hopper-buildbox",
    path: "/home/hopper/shop",
    runner: "harness, the parent process",
  },
};

const HOLDING: Badge = { text: `holds ${SCOPE}`, tone: "go" };

const STORY: readonly Omit<Step, "number" | "glyph">[] = [
  {
    from: "m1",
    to: "redis",
    label: "acquire",
    tone: "go",
    machine: "m1",
    lines: [`$ AGENT_ID=backend-builder alock acquire "${SCOPE}" "rewriting the invoices"`],
    caption: "On Machine 1, the agent backend-builder claims lib/billing/** before it writes a line.",
    scene: { holder: null, m1: null, m2: null },
    ms: 2600,
  },
  {
    from: "redis",
    to: "m1",
    label: "ACQUIRED",
    tone: "go",
    machine: "m1",
    lines: [ACQUIRED_BY_AGENT],
    caption: "Redis records the lock, and Machine 1 gets ACQUIRED. The agent starts writing.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: null },
    ms: 3000,
  },
  {
    from: "m2",
    to: "redis",
    label: "show repo",
    tone: "neutral",
    machine: "m2",
    lines: ["$ alock show repo acme/shop"],
    caption: "Machine 2 has its own clone, at another path. It asks the same Redis what is held on acme/shop.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: null },
    ms: 2600,
  },
  {
    from: "redis",
    to: "m2",
    label: "1 lock",
    tone: "neutral",
    machine: "m2",
    lines: SHOW_REPO,
    caption:
      "One lock, held by backend-builder on turing-laptop. Alive reads unknown, because no host can see another's processes.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: null },
    ms: 5200,
  },
  {
    from: "m2",
    to: "redis",
    label: "acquire",
    tone: "alarm",
    machine: "m2",
    lines: [`$ until AGENT_ID=harness alock acquire "${SCOPE}" "starting an agent on billing"; do sleep 30; done`],
    caption: "The harness on Machine 2 wants the same scope before it starts an agent of its own.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: null },
    ms: 2800,
  },
  {
    from: "redis",
    to: "m2",
    label: "REFUSED",
    tone: "alarm",
    machine: "m2",
    lines: REFUSED,
    caption: "Refused at once, with exit 1, naming who holds it and why. alock never waits; the harness's loop does.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: { text: "refused, try 1", tone: "alarm" } },
    ms: 3600,
  },
  {
    from: "m2",
    to: "m2",
    label: "sleep 30",
    tone: "alarm",
    machine: "m2",
    lines: ["# sleep 30, then try 2", ...REFUSED],
    caption: "The harness sleeps 30 seconds and asks again. Still held, so still refused, and it keeps waiting.",
    scene: { holder: "backend-builder", m1: HOLDING, m2: { text: "waiting, try 2", tone: "alarm" } },
    ms: 3600,
  },
  {
    from: "m1",
    to: "redis",
    label: "release",
    tone: "neutral",
    machine: "m1",
    lines: [`$ alock release "${SCOPE}"`, RELEASED],
    caption: "backend-builder is done, and gives the lock back.",
    scene: { holder: null, m1: null, m2: { text: "waiting, try 2", tone: "alarm" } },
    ms: 2800,
  },
  {
    from: "redis",
    to: "m2",
    label: "ACQUIRED",
    tone: "go",
    machine: "m2",
    lines: ["# sleep 30, then try 3", ACQUIRED_BY_HARNESS, "# the loop ends, and the harness starts its agent"],
    caption: "The next try is ACQUIRED. The loop ends, and the harness starts its agent on lib/billing/**.",
    scene: { holder: "harness", m1: null, m2: { ...HOLDING, text: `holds ${SCOPE}, try 3` } },
    ms: 4200,
  },
];

const FIRST_GLYPH = 0x2776; // ❶

export const STEPS: readonly Step[] = STORY.map((step, index) => ({
  ...step,
  number: index + 1,
  glyph: String.fromCodePoint(FIRST_GLYPH + index),
}));

/** @throws when there is no such step, which is a programming error */
export function stepAt(number: number): Step {
  const step = STEPS[number - 1];
  if (!step) throw new Error(`The story has no step ${number}`);
  return step;
}

/** One line in a machine's terminal, and the step that wrote it. */
export type TerminalLine = { step: number; text: string };

/** Everything a machine's terminal shows once step `number` has run. */
export function terminalAt(machine: MachineId, number: number): TerminalLine[] {
  return STEPS.filter((step) => step.machine === machine && step.number <= number).flatMap((step) =>
    step.lines.map((text) => ({ step: step.number, text })),
  );
}

/** The most lines a machine's terminal ever shows, so its height never jumps. */
export function terminalHeight(machine: MachineId): number {
  return terminalAt(machine, STEPS.length).length;
}

/** The widest line a machine's terminal ever shows, in characters. */
export function terminalWidth(machine: MachineId): number {
  return Math.max(...terminalAt(machine, STEPS.length).map((line) => line.text.length + 2));
}

/** The glyphs of every step that travels from `from` to `to`, for the storyboard. */
export function glyphsOn(from: NodeId, to: NodeId): string {
  return STEPS.filter((step) => step.from === from && step.to === to)
    .map((step) => step.glyph)
    .join("");
}
