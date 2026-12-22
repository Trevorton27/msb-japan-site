import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setAdminLocale } from "@/lib/admin-locale-store";
import { AdminAssistant } from "@/components/admin/admin-assistant";

const section = {
  id: "6-events/creating-a-new-event",
  title: "6. Events › Creating a New Event",
  excerpt: "Click New Event.",
  body: "Click **New Event**.\n\n| Field | Meaning |\n|---|---|\n| Title | The name |",
};

function streamOf(...events: object[]) {
  const text = events.map((e) => JSON.stringify(e) + "\n").join("");
  return new Response(new TextEncoder().encode(text), { status: 200 });
}

const fetchMock = vi.fn<typeof fetch>();

function ask(question: string) {
  render(<AdminAssistant />);
  fireEvent.click(screen.getByRole("button", { name: "Open dashboard assistant" }));
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: question } });
  fireEvent.submit(input.closest("form")!);
}

const assistantCalls = () =>
  fetchMock.mock.calls.filter(([url]) => url === "/api/admin/assistant");

describe("AdminAssistant search-first", () => {
  beforeEach(() => {
    setAdminLocale("en");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    // jsdom has no layout, so scrollTo is missing.
    Element.prototype.scrollTo = () => {};
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows manual sections first and calls the model only when asked", async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).startsWith("/api/admin/assistant/search")
        ? Response.json({ results: [section] })
        : streamOf({ type: "text", text: "Open **Events**." }, { type: "done" })
    );

    ask("How do I create an event?");

    expect(await screen.findByText("6. Events › Creating a New Event")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0]![0]).toBe(
      "/api/admin/assistant/search?q=How%20do%20I%20create%20an%20event%3F"
    );
    expect(assistantCalls()).toHaveLength(0);
    // The section body renders its table.
    expect(screen.getByRole("columnheader", { name: "Field" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ask the assistant" }));

    expect(await screen.findByText("Events")).toBeInTheDocument();
    expect(assistantCalls()).toHaveLength(1);
    const body = JSON.parse(assistantCalls()[0]![1]!.body as string);
    expect(body.messages).toEqual([{ role: "user", content: "How do I create an event?" }]);
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Ask the assistant" })).not.toBeInTheDocument()
    );
  });

  it("asks the model straight away when the manual has nothing", async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).startsWith("/api/admin/assistant/search")
        ? Response.json({ results: [] })
        : streamOf({ type: "text", text: "I can only help with the dashboard." }, { type: "done" })
    );

    ask("What's the weather?");

    expect(await screen.findByText("I can only help with the dashboard.")).toBeInTheDocument();
    expect(assistantCalls()).toHaveLength(1);
  });

  it("asks the model if the search itself fails", async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).startsWith("/api/admin/assistant/search")
        ? new Response(null, { status: 500 })
        : streamOf({ type: "text", text: "Here's how." }, { type: "done" })
    );

    ask("How do I add a user?");

    expect(await screen.findByText("Here's how.")).toBeInTheDocument();
  });

  it("sends earlier answered questions as history, but not manual results or errors", async () => {
    let replies = 0;
    fetchMock.mockImplementation(async (url) => {
      if (String(url).startsWith("/api/admin/assistant/search")) {
        return Response.json({ results: [] });
      }
      replies++;
      return replies === 2
        ? streamOf({ type: "error", message: "Busy." })
        : streamOf({ type: "text", text: `Answer ${replies}` }, { type: "done" });
    });

    ask("First?");
    await screen.findByText("Answer 1");
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Second?" } });
    fireEvent.submit(input.closest("form")!);
    await screen.findByText("Busy.");
    fireEvent.change(input, { target: { value: "Third?" } });
    fireEvent.submit(input.closest("form")!);
    await screen.findByText("Answer 3");

    const last = JSON.parse(assistantCalls()[2]![1]!.body as string);
    expect(last.messages).toEqual([
      { role: "user", content: "First?" },
      { role: "assistant", content: "Answer 1" },
      { role: "user", content: "Third?" },
    ]);
  });
});
