import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// The template stylesheet styles bare elements (body, header, nav, section,
// h1…). These tests make sure every rule we ship is scoped to a template
// root, so members, admin and unmigrated pages can't be restyled by it.

// Splits a selector list on commas that aren't inside parentheses.
function splitTopLevel(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of list) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current.trim());
  return parts;
}

function selectors(css: string): string[] {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  const re = /([^{}]+)\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(noComments))) {
    const prelude = (m[1] ?? "").trim();
    if (!prelude || prelude.startsWith("@")) continue;
    out.push(...splitTopLevel(prelude));
  }
  return out;
}

const SCOPED = /^(\.tpl\b|:where\(\.tpl\)|html\.fade-pending \.tpl\b)/;

describe("template v1 CSS", () => {
  it("generated file matches the vendored template", () => {
    expect(() =>
      execFileSync("node", ["scripts/build-template-css.mjs", "--check"], { stdio: "pipe" })
    ).not.toThrow();
  });

  for (const file of ["src/styles/template-v1.generated.css", "src/styles/template-v1.css"]) {
    it(`${file} scopes every selector to .tpl`, () => {
      const unscoped = selectors(readFileSync(file, "utf8")).filter((s) => !SCOPED.test(s));
      expect(unscoped).toEqual([]);
    });
  }
});
