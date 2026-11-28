"use client";

import { useEffect, useReducer, useState } from "react";
import { SCRIPT, YOU, openingSession, ready, reduce, stepCommand } from "@/lib/demo";
import type { Session } from "@/lib/demo";

const FIRST_KEY_MS = 900;
const KEY_MS = 20;
const ENTER_MS = 420;

type Typed = { step: number; text: string };

function timestamp(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/**
 * The demo's state: the session, who the visitor is claiming as, and the
 * command being typed while the opening script plays.
 */
export function useClaimMap(): {
  session: Session;
  isReady: boolean;
  typing: string;
  actorId: string;
  setActorId: (id: string) => void;
  claim: (scope: string) => void;
  reset: () => void;
} {
  const [session, dispatch] = useReducer(reduce, undefined, openingSession);
  const [actorId, setActorId] = useState<string>(YOU.id);
  const [typed, setTyped] = useState<Typed>({ step: -1, text: "" });

  const played = session.played;

  // Type the next scripted command, then run it. Every state change happens in
  // a timer, so leaving mid-script (or a visitor's click) cancels cleanly.
  useEffect(() => {
    const step = SCRIPT[played];
    if (!step) return;

    const command = stepCommand(step);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let length = 0;
    let timer: ReturnType<typeof setTimeout>;

    function run() {
      dispatch({ type: "play" });
    }

    function key() {
      length += 1;
      setTyped({ step: played, text: command.slice(0, length) });
      timer = length < command.length ? setTimeout(key, KEY_MS) : setTimeout(run, ENTER_MS);
    }

    timer = still ? setTimeout(run, 0) : setTimeout(key, played === 0 ? FIRST_KEY_MS : ENTER_MS);
    return () => clearTimeout(timer);
  }, [played]);

  return {
    session,
    isReady: ready(session),
    typing: typed.step === played ? typed.text : "",
    actorId,
    setActorId,
    claim: (scope) => dispatch({ type: "claim", holderId: actorId, scope, since: timestamp() }),
    reset: () => dispatch({ type: "reset" }),
  };
}
