import type { Holder } from "@/lib/locks";

/** Everybody who holds, or may ask for, a lock in the demo. */
export type CastMember = Holder & {
  /** Paint lane in the tree's gutter, left to right. */
  lane: number;
  /** One line on who this is, shown beside the name. */
  role: string;
  /** A holder with no AGENT_ID of its own types `alock` bare. */
  bare: boolean;
};

export const DISPATCHER: CastMember = {
  id: "dispatcher",
  parentId: null,
  lane: 0,
  role: "The Ruby process that started the agents",
  bare: false,
};

export const BACKEND: CastMember = {
  id: "backend",
  parentId: "dispatcher",
  lane: 1,
  role: "An agent the dispatcher started",
  bare: false,
};

export const FRONTEND: CastMember = {
  id: "frontend",
  parentId: "dispatcher",
  lane: 2,
  role: "Another agent of the same dispatcher",
  bare: false,
};

export const YOU: CastMember = {
  id: "you",
  parentId: null,
  lane: 3,
  role: "A stranger in another terminal",
  bare: true,
};

export const CAST: readonly CastMember[] = [DISPATCHER, BACKEND, FRONTEND, YOU];

/** The identities a visitor can claim as. */
export const PLAYABLE: readonly CastMember[] = [YOU, FRONTEND];

const BY_ID = new Map(CAST.map((member) => [member.id, member]));

/** @throws when the id names nobody in the cast, which is a programming error */
export function castMember(id: string): CastMember {
  const member = BY_ID.get(id);
  if (!member) throw new Error(`Nobody in the demo is called ${id}`);
  return member;
}
