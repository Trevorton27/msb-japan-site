import { describe, it, expect } from "vitest";
import { formatDonateButton, formatYenDigits } from "@/lib/donation-format";
import ja from "@/dictionaries/ja.json";
import en from "@/dictionaries/en.json";

describe("formatDonateButton", () => {
  it("renders the JA format ￥xxx. 寄付する", () => {
    expect(formatDonateButton(ja.donate.donateButton, 5000)).toBe(
      "￥5,000. 寄付する"
    );
  });

  it("renders the JA monthly variant", () => {
    expect(formatDonateButton(ja.donate.donateButtonMonthly, 10000)).toBe(
      "￥10,000 / 月. 寄付する"
    );
  });

  it("renders the EN format", () => {
    expect(formatDonateButton(en.donate.donateButton, 30000)).toBe(
      "Donate ¥30,000"
    );
  });

  it("groups thousands and drops fractions", () => {
    expect(formatYenDigits(1234567)).toBe("1,234,567");
    expect(formatYenDigits(100.9)).toBe("100");
  });
});

describe("donation page copy (client PDF, 2026-10)", () => {
  it("uses the requested Japanese wording", () => {
    expect(ja.donate.title).toBe("ご寄付");
    expect(ja.donate.designationDrupcho).toBe("供養行");
    expect(ja.donate.prayerRequest).toBe("コメント");
    expect(ja.donate.prayerRequestHint).toBe(
      "放生会と供養行へのご寄付の場合は、お名前と祈願文をご記入ください"
    );
  });

  it("uses the requested English wording", () => {
    expect(en.donate.designation).toBe("Designation");
    expect(en.donate.designationLifeRelease).toBe("Life Release");
    expect(en.donate.designationDrupcho).toBe("Drupchö offering");
    expect(en.donate.prayerRequest).toBe("Comment");
    expect(en.donate.prayerRequestHint).toBe(
      "If you are making donation for Life Release or Drupchö, please write your name and prayer request"
    );
  });

  it("no longer contains the replaced wording", () => {
    const all = JSON.stringify([ja.donate, en.donate]);
    for (const old of [
      "寄付のお願い",
      "ドゥプチュ供養",
      "Life-release",
      "sponsorship",
      "Prayer Request",
    ]) {
      expect(all).not.toContain(old);
    }
  });
});
