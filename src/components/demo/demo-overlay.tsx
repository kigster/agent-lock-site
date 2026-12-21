"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui";

/** The terminal recording, at its own size: it is shown no wider than that. */
export const DEMO = {
  src: "/demos/alock-demo-01.gif",
  width: 1400,
  height: 820,
  title: "Demo of Using alock in Terminal",
} as const;

/**
 * The bar's Demo button, and the overlay it opens: a dark sheet over the whole
 * window, the title, and the recording under it. The overlay is a modal
 * <dialog>, so focus stays inside it, Escape closes it, and focus goes back to
 * the button. The GIF is fetched only once the overlay opens.
 */
export function DemoLauncher() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="font-semibold tracking-wide"
        data-testid="demo-button"
      >
        Demo
      </Button>
      {/* Keep the full-screen player outside the sticky header's backdrop filter. */}
      {open ? createPortal(<DemoOverlay onClose={() => setOpen(false)} />, document.body) : null}
    </>
  );
}

function DemoOverlay({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  // Every way out goes through the dialog's own close(): it fires `close`,
  // which unmounts the overlay, and it hands focus back to the Demo button. No
  // cleanup closes it, since React runs effects twice in development and the
  // second run would find it closed by the first. The listener is the DOM's
  // own: React's onClose on a <dialog> did not reach it here.
  useLayoutEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    if (!sheet.open) {
      sheet.showModal();
      // After showModal, which would otherwise focus the X: see the title below.
      title.current?.focus();
    }
    sheet.addEventListener("close", onClose);
    return () => sheet.removeEventListener("close", onClose);
  }, [onClose]);

  return (
    // `asphalt` resolves every token in the dark scheme, so the sheet is dark in either theme.
    <dialog
      ref={dialog}
      aria-labelledby="demo-title"
      className="demo-overlay asphalt"
      data-testid="demo-overlay"
    >
      <button type="button" className="demo-close" aria-label="Close the demo" onClick={() => dialog.current?.close()}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </button>
      {/* Focus opens on the title, which names the dialog. On the X it would count as
          :focus-visible, and the X would glow before anyone pointed at it. */}
      <h1 ref={title} id="demo-title" className="demo-title" tabIndex={-1}>
        {DEMO.title}
      </h1>
      {/* Unoptimized: the image optimizer would keep only the first frame. */}
      <Image
        src={DEMO.src}
        width={DEMO.width}
        height={DEMO.height}
        alt="A terminal session: agents claim files with alock, one is refused, then the lock is released."
        unoptimized
        // It is the largest thing on screen the moment it mounts, so it loads at once.
        loading="eager"
        className="demo-gif"
      />
    </dialog>
  );
}
