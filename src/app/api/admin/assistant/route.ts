import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { canUseAssistant } from "@/server/admin-assistant/access";
import {
  ASSISTANT_INSTRUCTIONS,
  getAssistantContext,
  getFixedReference,
} from "@/server/admin-assistant/knowledge";

const requestSchema = z.object({
  locale: z.enum(["ja", "en"]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(4000),
      })
    )
    .min(1)
    .max(40)
    .refine((m) => m[0]?.role === "user" && m.at(-1)?.role === "user", {
      message: "Conversation must start and end with a user message",
    }),
});

export type AssistantStreamEvent =
  | { type: "text"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };

let client: Anthropic | null = null;

/** Bad key or no credits: retrying won't help, an administrator has to act. */
function isAccountError(error: unknown): boolean {
  if (error instanceof Anthropic.AuthenticationError) return true;
  if (!(error instanceof Anthropic.APIError)) return false;
  // An empty balance arrives as a generic 400 invalid_request_error, so the
  // message is the only way to tell it from a malformed request.
  return (
    error.status === 402 || /credit balance is too low/i.test(error.message)
  );
}

export async function POST(request: Request) {
  const session = await auth();
  const user = session?.user;
  if (!user || !canUseAssistant(user.roles)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "The assistant is not configured (ANTHROPIC_API_KEY is missing)." },
      { status: 503 }
    );
  }

  if (!checkRateLimit(`admin-assistant:${user.id}`, { max: 20, windowMs: 60_000 })) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { locale, messages } = parsed.data;

  // Retrieve for the latest question, plus the one before it so short
  // follow-ups ("and how do I delete it?") still find the right material.
  const userTurns = messages.filter((m) => m.role === "user");
  const query = userTurns
    .slice(-2)
    .map((m) => m.content)
    .join("\n");
  const [fixedReference, context] = await Promise.all([
    getFixedReference(),
    getAssistantContext(query),
  ]);
  client ??= new Anthropic();

  // The fixed reference block is cached; the per-question excerpts and the
  // per-user context come after the cache breakpoint so they don't invalidate it.
  const userContext = [
    `Current user's roles: ${user.roles.join(", ") || "(none)"}.`,
    `Current user's permissions: ${user.permissions.join(", ") || "(none)"}.`,
    `Admin UI language currently selected: ${locale === "ja" ? "Japanese" : "English"}.`,
  ].join("\n");

  const stream = client.beta.messages.stream({
    // Haiku has no server-side refusal fallback; a refusal shows the
    // "couldn't answer" message below.
    model: "claude-haiku-5-5",
    max_tokens: 16000,
    output_config: { effort: "medium" },
    system: [
      {
        type: "text",
        text: `${ASSISTANT_INSTRUCTIONS}\n\n${fixedReference}`,
        cache_control: { type: "ephemeral" },
      },
      { type: "text", text: context },
      { type: "text", text: userContext },
    ],
    messages,
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: AssistantStreamEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));

      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            send({ type: "text", text: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send({
            type: "error",
            message:
              locale === "ja"
                ? "この質問にはお答えできませんでした。言い方を変えてもう一度お試しください。"
                : "I couldn't answer that one. Please try rephrasing your question.",
          });
        }
        send({ type: "done" });
      } catch (error) {
        console.error("[admin-assistant]", error);
        let message =
          locale === "ja"
            ? "アシスタントでエラーが発生しました。しばらくしてからもう一度お試しください。"
            : "The assistant ran into an error. Please try again in a moment.";
        if (error instanceof Anthropic.RateLimitError) {
          message =
            locale === "ja"
              ? "アシスタントが混み合っています。少し待ってから再度お試しください。"
              : "The assistant is busy right now. Please wait a moment and try again.";
        } else if (isAccountError(error)) {
          message =
            locale === "ja"
              ? "アシスタントのAPIアカウントに問題があるため、現在ご利用いただけません。サイト管理者にご連絡ください。"
              : "The assistant is unavailable because its API account needs attention. Please contact the site administrator.";
        }
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
