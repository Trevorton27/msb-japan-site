import { describe, it, expect, vi, beforeEach } from "vitest";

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

const PUBLIC_PATHS = [
  ["/ja/blog", "layout"],
  ["/en/blog", "layout"],
  ["/ja/teachings", "layout"],
  ["/en/teachings", "layout"],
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
