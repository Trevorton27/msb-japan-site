import { describe, expect, it } from "vitest";
import {
  issueNumberFromTitle,
  loadTemplate,
  teachingSlug,
} from "../../../scripts/import-template-v1-teachings";

describe("template v1 teachings import", () => {
  it("derives slugs from the template file names (route map rule)", () => {
    expect(teachingSlug("dharma-2020-12-09.html")).toBe("2020-12-09");
    expect(teachingSlug("dharma-Durpchu.html")).toBe("durpchu");
    expect(teachingSlug("link-link1.html")).toBe("link1");
  });

  it("reads MSBJ Link issue numbers, full-width digits included", () => {
    expect(issueNumberFromTitle("＃１《迷乱を超える》")).toBe(1);
    expect(
      issueNumberFromTitle("＃4《あらゆる体験をポジティブに捉える》")
    ).toBe(4);
    expect(issueNumberFromTitle("幸せの原理")).toBeNull();
  });

  it("parses all 30 template teachings with clean bodies and known topics", () => {
    const { topics, teachings } = loadTemplate();
    const topicSlugs = new Set(topics.map((t) => t.slug));
    expect(topics).toHaveLength(7);
    expect(teachings).toHaveLength(30);
    expect(teachings.filter((t) => t.format === "MSBJ_LINK")).toHaveLength(4);
    expect(new Set(teachings.map((t) => t.slugJa)).size).toBe(30);
    for (const t of teachings) {
      expect(t.bodyJa.length, t.slugJa).toBeGreaterThan(100);
      expect(t.bodyJa, t.slugJa).not.toMatch(
        /<(img|time|a|script)\b|\sclass=|teaching-date|photo-credit/
      );
      expect(topicSlugs.has(t.primaryTopic), t.slugJa).toBe(true);
      for (const r of t.relatedTopics)
        expect(topicSlugs.has(r), t.slugJa).toBe(true);
      expect(t.displayDate, t.slugJa).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const series = teachings.filter((t) => t.seriesJa);
    expect(series).toHaveLength(14);
    expect(new Set(series.map((t) => t.seriesJa)).size).toBe(5);
    expect(teachings.find((t) => t.slugJa === "2019-02-06")).toMatchObject({
      seriesJa: "日中、睡眠、夢",
      seriesPart: 2,
    });
  });
});
