import { describe, it, expect, vi, beforeEach } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

// The public /blog and /teachings pages are prerendered, so every admin
// action that changes what they list must revalidate them.

const revalidatePath = vi.fn();
const create = vi.fn();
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
      create: (...args: unknown[]) => create(...args),
      findUnique: vi.fn(),
      update: (...args: unknown[]) => update(...args),
      delete: (...args: unknown[]) => remove(...args),
    },
  },
}));

const {
  createContentPost,
  updateContentPost,
  updatePostStatus,
  deleteContentPost,
} = await import("@/server/actions/content");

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

describe("every post needs a format", () => {
  const post = {
    slugJa: "テスト",
    titleJa: "テスト",
    type: "TEACHING" as const,
    status: "PUBLISHED" as const,
  };

  it.each([undefined, "", "NONE"])("rejects %j", async (format) => {
    const data = { ...post, format } as never;
    await expect(createContentPost(data)).rejects.toThrow();
    await expect(updateContentPost("post_1", data)).rejects.toThrow();
    expect(create).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it.each(["DHARMA_ARTICLE", "MSBJ_LINK", "OTHER"] as const)(
    "saves %s",
    async (format) => {
      create.mockResolvedValue({ id: "post_1" });
      await createContentPost({ ...post, format });
      await updateContentPost("post_1", { ...post, format });
      expect(create.mock.calls[0]![0].data.format).toBe(format);
      expect(update.mock.calls[0]![0].data.format).toBe(format);
    }
  );
});
