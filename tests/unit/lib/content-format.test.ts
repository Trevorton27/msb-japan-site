import { describe, expect, it } from "vitest";
import type { ContentPost } from "@prisma/client";
import { isNewsPost } from "@/lib/content-format";
import { contentPostPath } from "@/lib/content-path";

type Post = Pick<ContentPost, "slugJa" | "slugEn" | "type" | "format">;
const post = (p: Partial<Post>): Post => ({
  slugJa: "osirase",
  slugEn: "news-item",
  type: "BLOG",
  format: "OTHER",
  ...p,
});

describe("isNewsPost", () => {
  it("is true for blog posts with the Other format, or none (older rows)", () => {
    expect(isNewsPost(post({}))).toBe(true);
    expect(isNewsPost(post({ format: null }))).toBe(true);
  });

  it("is false for archive formats and other types", () => {
    expect(isNewsPost(post({ format: "DHARMA_ARTICLE" }))).toBe(false);
    expect(isNewsPost(post({ format: "MSBJ_LINK" }))).toBe(false);
    expect(isNewsPost(post({ type: "TEACHING" }))).toBe(false);
  });
});

describe("contentPostPath", () => {
  it("sends each kind of post to its page", () => {
    expect(contentPostPath("ja", post({}))).toBe("/ja/news/osirase");
    expect(contentPostPath("en", post({}))).toBe("/en/news/news-item");
    expect(contentPostPath("ja", post({ format: "DHARMA_ARTICLE" }))).toBe(
      "/ja/blog/osirase"
    );
    expect(contentPostPath("ja", post({ format: "MSBJ_LINK" }))).toBe(
      "/ja/teachings/msbj-link/osirase"
    );
    expect(contentPostPath("ja", post({ type: "TEACHING" }))).toBe(
      "/ja/teachings/osirase"
    );
  });
});
