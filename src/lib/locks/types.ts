/** Who is asking. A parent of `null` means the holder is nobody's child. */
export type Holder = {
  id: string;
  parentId: string | null;
};

/** One live claim, as `alock list` would report it. */
export type Lock = {
  scope: string;
  holder: string;
  parentId: string | null;
  intent: string;
  since: string;
};

export type AcquireOutcome =
  | { status: "acquired"; lock: Lock }
  | { status: "already_mine"; lock: Lock }
  | { status: "held"; blocking: Lock[] }
  | { status: "parent_scope"; lock: Lock };

export type ReleaseOutcome =
  | { status: "released"; lock: Lock }
  | { status: "not_found"; scope: string }
  | { status: "refused"; lock: Lock };

export type Outcome = AcquireOutcome | ReleaseOutcome;
