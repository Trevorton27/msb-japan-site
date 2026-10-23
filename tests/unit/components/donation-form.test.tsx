import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import ja from "@/dictionaries/ja.json";
import en from "@/dictionaries/en.json";

const createDonation = vi.fn();
vi.mock("@/server/actions/donations", () => ({
  createDonation: (...args: unknown[]) => createDonation(...args),
}));

import { DonationForm } from "@/components/public/donation-form";

function submitButton() {
  return screen.getByRole("button", { name: /寄付する|Donate/ });
}

describe("DonationForm", () => {
  beforeEach(() => {
    createDonation.mockReset();
  });
  afterEach(cleanup);

  it("shows the default amount on the JA button", () => {
    render(<DonationForm locale="ja" dict={ja.donate} />);
    expect(submitButton()).toHaveTextContent("￥5,000. 寄付する");
  });

  it("updates the button when a preset amount and monthly are chosen", () => {
    render(<DonationForm locale="ja" dict={ja.donate} />);
    fireEvent.click(screen.getByRole("button", { name: "¥10,000" }));
    expect(screen.getByRole("button", { name: "¥10,000" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(submitButton()).toHaveTextContent("￥10,000. 寄付する");
    fireEvent.click(screen.getByLabelText(ja.donate.monthly));
    expect(submitButton()).toHaveTextContent("￥10,000 / 月. 寄付する");
  });

  it("uses a custom amount", () => {
    render(<DonationForm locale="en" dict={en.donate} />);
    fireEvent.click(
      screen.getByRole("button", { name: `¥ ${en.donate.customAmount}` })
    );
    fireEvent.change(screen.getByLabelText(en.donate.customAmount), {
      target: { value: "2500" },
    });
    expect(submitButton()).toHaveTextContent("Donate ¥2,500");
  });

  it("renders designation tabs and the comment field with its hint", () => {
    render(<DonationForm locale="ja" dict={ja.donate} />);
    expect(screen.getByLabelText("一般寄付")).toBeChecked();
    fireEvent.click(screen.getByLabelText("供養行"));
    expect(screen.getByLabelText("供養行")).toBeChecked();
    expect(screen.getByText(ja.donate.designationUnitNote)).toBeVisible();
    const comment = screen.getByLabelText("コメント");
    expect(comment).toHaveAccessibleDescription(ja.donate.prayerRequestHint);
  });

  it("submits the numeric amount, frequency and designation", async () => {
    createDonation.mockResolvedValue({ success: false });
    render(<DonationForm locale="ja" dict={ja.donate} />);
    fireEvent.click(screen.getByRole("button", { name: "¥30,000" }));
    fireEvent.click(screen.getByLabelText(ja.donate.monthly));
    fireEvent.click(screen.getByLabelText("放生会"));
    fireEvent.change(screen.getByLabelText(ja.donate.email), {
      target: { value: "donor@example.com" },
    });
    fireEvent.change(screen.getByLabelText("コメント"), {
      target: { value: "祈願" },
    });
    fireEvent.click(submitButton());

    await waitFor(() => expect(createDonation).toHaveBeenCalledTimes(1));
    expect(createDonation).toHaveBeenCalledWith({
      email: "donor@example.com",
      amount: 30000,
      recurring: true,
      designation: "LIFE_RELEASE",
      donorName: undefined,
      message: "祈願",
      locale: "ja",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(ja.donate.error);
  });
});
