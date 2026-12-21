import { describe, it, expect, vi, beforeEach } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

// The public /blog and /teachings pages are prerendered, so every admin
// action that changes what they list must revalidate them.

const revalidatePath = vi.fn();
const update = vi.fn();
const remove = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));
vi.mock("@/lib/auth/rbac", () => ({
  requirePermission: vi.fn(),
  getCurrentUser: vi.fn(),
}));
vi.mock("@/lib/db", () => ({
  db: {
    contentPost: {
      update: (...args: unknown[]) => update(...args),
      delete: (...args: unknown[]) => remove(...args),
    },
  },
}));

const { updatePostStatus, deleteContentPost } =
  await import("@/server/actions/content");

// Route patterns (file structure), not URLs: with "layout", a URL such as
// "/ja/blog" matches nothing and the public page stays stale.
const PUBLIC_PATHS = [
  ["/[locale]/(public)", "page"],
  ["/[locale]/(public)/news", "layout"],
  ["/[locale]/(public)/blog", "layout"],
  ["/[locale]/(public)/teachings", "layout"],
];

beforeEach(() => vi.clearAllMocks());

describe("content actions revalidate the public pages", () => {
  it.each(["PUBLISHED", "ARCHIVED", "DRAFT"] as const)(
    "updatePostStatus(%s)",
    async (status) => {
      await updatePostStatus("post_1", status);
      expect(update).toHaveBeenCalledOnce();
      for (const args of PUBLIC_PATHS) {
        expect(revalidatePath).toHaveBeenCalledWith(...args);
      }
    }
  );

  it("deleteContentPost", async () => {
    await deleteContentPost("post_1");
    expect(remove).toHaveBeenCalledOnce();
    for (const args of PUBLIC_PATHS) {
      expect(revalidatePath).toHaveBeenCalledWith(...args);
    }
  });
});

describe("revalidated route patterns", () => {
  it("each names a real route folder under src/app", async () => {
    await updatePostStatus("post_1", "PUBLISHED");
    const typed = revalidatePath.mock.calls.filter((c) => c[1]);
    expect(typed.length).toBeGreaterThan(0);
    for (const [route] of typed) {
      expect(existsSync(path.join("src/app", route as string))).toBe(true);
    }
  });
});
