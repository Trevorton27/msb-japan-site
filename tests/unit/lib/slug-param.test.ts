import { describe, expect, it } from "vitest";
import { decodeSlug } from "@/lib/slug-param";

describe("decodeSlug", () => {
  it("decodes a Japanese slug and leaves others alone", () => {
    expect(decodeSlug("%E3%83%86%E3%82%B9%E3%83%88")).toBe("テスト");
    expect(decodeSlug("テスト")).toBe("テスト");
    expect(decodeSlug("vision")).toBe("vision");
    expect(decodeSlug("100%")).toBe("100%");
  });
});
