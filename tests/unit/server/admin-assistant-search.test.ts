import { describe, expect, it } from "vitest";
import {
  buildGlossary,
  createSearchIndex,
  excerpt,
  expandQuery,
  parseManualSections,
  stem,
  tokenize,
} from "@/server/admin-assistant/search";
import {
  getAssistantContext,
  getFixedReference,
  searchManual,
} from "@/server/admin-assistant/knowledge";

describe("tokenize", () => {
  it("stems English word forms to the same key and drops stopwords", () => {
    expect(tokenize("How do I create events?")).toEqual(["creat", "event"]);
    expect(stem("creating")).toBe(stem("created"));
    expect(stem("categories")).toBe("category");
  });

  it("splits camelCase identifiers into words", () => {
    expect(tokenize("createEvent")).toEqual(["creat", "event"]);
  });

  it("splits Japanese into overlapping two-character pieces", () => {
    expect(tokenize("寄付金")).toEqual(["寄付", "付金"]);
    expect(tokenize("本")).toEqual(["本"]);
  });
});

describe("expandQuery", () => {
  const glossary = buildGlossary([["新規イベント", "New Event"]]);

  it("adds the English for Japanese dashboard terms", () => {
    expect(expandQuery("新規イベントの作り方", glossary)).toContain("New Event");
    expect(expandQuery("パスワードをリセット", glossary)).toMatch(/password.*reset|reset.*password/);
  });

  it("matches the longest term only once (ユーザー, not also ユーザ)", () => {
    const expanded = expandQuery("ユーザー", glossary);
    expect(expanded.match(/user/g)).toHaveLength(1);
  });

  it("leaves English queries alone", () => {
    expect(expandQuery("add a user", glossary)).toBe("add a user");
  });
});

describe("parseManualSections", () => {
  const manual = [
    "# Manual",
    "## Table of Contents",
    "1. [Events](#events)",
    "## 6. Events",
    "Events intro.",
    "### Creating an Event",
    "Click **New Event**.",
    "```",
    "## not a heading",
    "```",
    "#### Recurring",
    "Pick a pattern.",
    "---",
    "### Empty",
    "## 7. Content",
    "Content intro.",
  ].join("\n");
  const sections = parseManualSections(manual);

  it("makes one section per ##, ### and #### heading, with its path", () => {
    expect(sections.map((s) => s.title)).toEqual([
      "6. Events",
      "6. Events › Creating an Event",
      "6. Events › Creating an Event › Recurring",
      "7. Content",
    ]);
    expect(sections[2]!.id).toBe("6-events/creating-an-event/recurring");
  });

  it("skips the table of contents, empty sections, rules, and headings in code", () => {
    expect(sections.some((s) => /contents|empty/i.test(s.title))).toBe(false);
    expect(sections[1]!.body).toContain("## not a heading");
    expect(sections[2]!.body).toBe("Pick a pattern.");
  });
});

describe("excerpt", () => {
  it("gives plain text without Markdown, tables or headings", () => {
    expect(excerpt("| a | b |\n**Bold** and [link](/x) `code`")).toBe("Bold and link code");
    expect(excerpt("word ".repeat(100), 20)).toHaveLength(20);
  });
});

describe("createSearchIndex", () => {
  const index = createSearchIndex([
    { id: "events", title: "Creating an Event", text: "Click New Event and fill in the form." },
    { id: "users", title: "Adding a User", text: "Open Users and click Add User." },
    { id: "redirects", title: "Redirects", text: "Send an old URL to a new one." },
  ]);

  it("ranks the best match first", () => {
    expect(index.search("how do I create an event", 3)[0]!.doc.id).toBe("events");
    expect(index.search("add users", 3)[0]!.doc.id).toBe("users");
  });

  it("returns nothing when no document matches", () => {
    expect(index.search("what's the weather today", 3)).toEqual([]);
  });

  it("needs two matching terms when the question has three or more", () => {
    // "users" matches only one of new/event/url/user, so it's left out.
    const ids = index.search("new event url users", 3).map((h) => h.doc.id);
    expect(ids).toEqual(expect.arrayContaining(["events", "redirects"]));
    expect(ids).not.toContain("users");
  });
});

// Against the real manual and dashboard source, so ranking regressions show up.
describe("manual search and retrieval", () => {
  it.each([
    ["How do I create a new event?", "6. Events › Creating a New Event"],
    ["set up a weekly recurring event", "Setting Up Recurring Events"],
    ["How do I connect Google Calendar?", "Google Calendar"],
    ["how to reset someone's password", "Resetting a User's Password"],
    ["新しいイベントを作成するには？", "6. Events › Creating a New Event"],
    ["パスワードをリセットしたい", "Resetting a User's Password"],
    ["リダイレクトの作り方", "Creating a Redirect"],
    ["会員にアクセス権を与えるには", "Managing Members"],
  ])("finds the right manual section for %s", async (question, title) => {
    const [top] = await searchManual(question, 3);
    expect(top?.title).toContain(title);
  });

  it("finds nothing for unrelated questions, so they go to the assistant", async () => {
    expect(await searchManual("what's the weather today", 3)).toEqual([]);
  });

  it("sends only matching material to the model, well under the old full prompt", async () => {
    const context = await getAssistantContext("How do I create a new event?");
    expect(context).toContain('<source path="src/components/admin/event-form.tsx">');
    expect(context).toContain("Creating a New Event");
    expect(context).not.toContain("Resetting a User's Password");
    const fixed = await getFixedReference();
    expect(fixed).toContain('<source path="src/lib/admin-labels.ts">');
    expect(fixed.length + context.length).toBeLessThan(80_000);
  });
});
