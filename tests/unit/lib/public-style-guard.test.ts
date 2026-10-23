import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Guards the client's design rules (PDF, 2026-10) on public-facing code:
// no italic text and no floating, shadowed card layouts.
const ROOTS = [
  "src/app/[locale]",
  "src/components/public",
  "src/components/commerce",
];

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) files(p, out);
    else if (p.endsWith(".tsx")) out.push(p);
  }
  return out;
}

const sources = ROOTS.flatMap((r) => files(r)).map((p) => ({
  p,
  s: readFileSync(p, "utf8"),
}));

describe("public design rules", () => {
  it("uses no italic utilities", () => {
    const hits = sources
      .filter(({ s }) => /\b(?:not-)?italic\b/.test(s))
      .map(({ p }) => p);
    expect(hits).toEqual([]);
  });

  it("does not use the floating Card component", () => {
    const hits = sources
      .filter(({ s }) => s.includes("@/components/ui/card"))
      .map(({ p }) => p);
    expect(hits).toEqual([]);
  });

  it("avoids heavy shadows and large rounded boxes", () => {
    const hits = sources
      .filter(({ s }) =>
        /\b(?:shadow-(?:md|lg|xl|2xl)|rounded-(?:xl|2xl|3xl))\b/.test(s)
      )
      .map(({ p }) => p);
    expect(hits).toEqual([]);
  });

  it("keeps italic and faux-italic off globally", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/font-synthesis: none/);
    expect(css).toMatch(
      /:where\(em, i, cite, var, dfn, address\) \{\s*font-style: normal;/
    );
  });
});
