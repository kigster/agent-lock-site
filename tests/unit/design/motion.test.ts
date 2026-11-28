import { describe, expect, it } from "vitest";
import { SECTION_FADE } from "@/lib/design";

describe("the section fade", () => {
  it("leaves in 250ms and arrives in 350ms", () => {
    expect(SECTION_FADE).toEqual({ out: 250, in: 350 });
  });
});
