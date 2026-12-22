"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  BookOpenIcon,
  MessageCircleQuestionIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import {
  subscribeAdminLocale,
  getAdminLocaleSnapshot,
  getAdminLocaleServerSnapshot,
} from "@/lib/admin-locale-store";
import type { AssistantStreamEvent } from "@/app/api/admin/assistant/route";
import type { ManualSearchResult } from "@/app/api/admin/assistant/search/route";

/** What the widget shows. Manual results are shown but never sent to the model. */
type ChatItem =
  | { id: number; kind: "user"; content: string }
  | { id: number; kind: "reply"; content: string; error?: boolean }
  | {
      id: number;
      kind: "manual";
      question: string;
      results: ManualSearchResult[];
      asked: boolean;
    };

/** A turn of the conversation the model sees: only questions put to it, and its answers. */
interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const labels = {
  ja: {
    open: "ダッシュボード・アシスタントを開く",
    title: "ダッシュボード・アシスタント",
    close: "閉じる",
    reset: "会話をリセット",
    placeholder: "質問を入力（例：新しいイベントの作り方）",
    send: "送信",
    thinking: "考えています…",
    searching: "マニュアルを検索しています…",
    fromManual: "ユーザーマニュアル（英語）の該当箇所",
    notHelpful: "解決しない場合は、アシスタントに質問できます。",
    ask: "アシスタントに聞く",
    greeting:
      "こんにちは。管理ダッシュボードの使い方についてご質問ください。まずユーザーマニュアルから該当する箇所を表示し、それで解決しない場合はアシスタント（AI）がお答えします。日本語でも英語でも質問できます。",
    suggestions: [
      "新しいイベントを作成するには？",
      "お知らせを公開するまでの流れは？",
      "新しいユーザーを追加して役割を設定するには？",
      "Googleカレンダーと連携するには？",
    ],
    failed: "送信できませんでした。もう一度お試しください。",
  },
  en: {
    open: "Open dashboard assistant",
    title: "Dashboard Assistant",
    close: "Close",
    reset: "Reset conversation",
    placeholder: "Ask a question (e.g. how do I create an event?)",
    send: "Send",
    thinking: "Thinking…",
    searching: "Searching the manual…",
    fromManual: "From the user manual",
    notHelpful: "Didn't answer your question?",
    ask: "Ask the assistant",
    greeting:
      "Hi! Ask how to do anything in the admin dashboard. I'll show the matching parts of the user manual first; if they don't help, the AI assistant can answer. You can ask in English or Japanese.",
    suggestions: [
      "How do I create a new event?",
      "How do I get a blog post published?",
      "How do I add a new user and give them a role?",
      "How do I connect Google Calendar?",
    ],
    failed: "Couldn't send. Please try again.",
  },
} as const;

// ─── Minimal Markdown (bold, inline code, links, lists, tables, paragraphs) ─

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${i++}`;
    if (match[2] !== undefined) {
      nodes.push(<strong key={key}>{match[2]}</strong>);
    } else if (match[3] !== undefined) {
      nodes.push(
        <code key={key} className="rounded bg-gray-100 px-1 py-0.5 text-[0.85em] dark:bg-gray-700">
          {match[3]}
        </code>
      );
    } else {
      const label = match[4]!;
      const href = match[5]!;
      const linkClass = "text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400";
      if (href.startsWith("/")) {
        nodes.push(
          <Link key={key} href={href} className={linkClass}>
            {label}
          </Link>
        );
      } else if (/^https?:\/\//.test(href)) {
        nodes.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {label}
          </a>
        );
      } else {
        nodes.push(label);
      }
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function Markdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let paragraph: string[] = [];
  let table: string[][] | null = null;
  let code: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const key = `p${blocks.length}`;
    blocks.push(
      <p key={key}>
        {paragraph.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {renderInline(line, `${key}-${i}`)}
          </Fragment>
        ))}
      </p>
    );
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    const key = `l${blocks.length}`;
    const items = list.items.map((item, i) => (
      <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
    ));
    blocks.push(
      list.ordered ? (
        <ol key={key} className="list-decimal space-y-1 pl-5">
          {items}
        </ol>
      ) : (
        <ul key={key} className="list-disc space-y-1 pl-5">
          {items}
        </ul>
      )
    );
    list = null;
  };
  const flushTable = () => {
    if (!table) return;
    const key = `t${blocks.length}`;
    const [head, ...rows] = table;
    blocks.push(
      <div key={key} className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {head!.map((cell, i) => (
                <th key={i} className="border-b px-1.5 py-1 text-left font-semibold dark:border-gray-600">
                  {renderInline(cell, `${key}-h${i}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) => (
                  <td key={i} className="border-b px-1.5 py-1 align-top dark:border-gray-600">
                    {renderInline(cell, `${key}-${r}-${i}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    table = null;
  };

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trimEnd();
    if (line.startsWith("```")) {
      if (code) {
        blocks.push(
          <pre key={`c${blocks.length}`} className="overflow-x-auto rounded bg-gray-100 p-2 text-xs dark:bg-gray-900">
            {code.join("\n")}
          </pre>
        );
        code = null;
      } else {
        flushParagraph();
        flushList();
        flushTable();
        code = [];
      }
      continue;
    }
    if (code) {
      code.push(rawLine);
      continue;
    }
    if (line.startsWith("|")) {
      flushParagraph();
      flushList();
      // Skip the |---|---| row under the header.
      if (/^\|[\s:|-]+\|$/.test(line)) continue;
      table ??= [];
      table.push(line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      continue;
    }
    flushTable();
    if (line.trim() === "---") continue;
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    if (ordered || bullet) {
      flushParagraph();
      const isOrdered = Boolean(ordered);
      if (list && list.ordered !== isOrdered) flushList();
      list ??= { ordered: isOrdered, items: [] };
      list.items.push((ordered ?? bullet)![1]!);
    } else if (line.trim() === "") {
      flushParagraph();
      flushList();
    } else {
      flushList();
      // Headings aren't expected, but render them as bold text if they appear.
      paragraph.push(line.replace(/^#{1,6}\s+(.*)$/, "**$1**"));
    }
  }
  flushParagraph();
  flushList();
  flushTable();

  return <div className="space-y-2">{blocks}</div>;
}

// ─── Manual results ─────────────────────────────────────────────────────────

function ManualResults({
  item,
  labels: l,
  disabled,
  onAsk,
}: {
  item: Extract<ChatItem, { kind: "manual" }>;
  labels: (typeof labels)["ja" | "en"];
  disabled: boolean;
  onAsk: () => void;
}) {
  return (
    <div className="mr-8 space-y-2 rounded-lg border px-3 py-2 dark:border-gray-600">
      <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
        <BookOpenIcon className="h-3.5 w-3.5" aria-hidden="true" />
        {l.fromManual}
      </p>
      <ul className="space-y-1.5">
        {item.results.map((r) => (
          <li key={r.id}>
            <details className="group rounded-md bg-gray-50 px-2 py-1.5 dark:bg-gray-700/60">
              <summary className="cursor-pointer list-none">
                <span className="font-medium group-open:underline">{r.title}</span>
                <span className="mt-0.5 block text-xs text-gray-600 group-open:hidden dark:text-gray-300">
                  {r.excerpt}
                </span>
              </summary>
              <div className="mt-2 max-h-72 overflow-y-auto border-t pt-2 dark:border-gray-600">
                <Markdown text={r.body} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      {!item.asked && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-600 dark:text-gray-300">{l.notHelpful}</span>
          <button
            type="button"
            onClick={onAsk}
            disabled={disabled}
            className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-3 py-1 text-xs text-white disabled:opacity-40 dark:bg-gray-100 dark:text-gray-900"
          >
            <SparklesIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {l.ask}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Widget ──────────────────────────────────────────────────────────────────

export function AdminAssistant() {
  const locale = useSyncExternalStore(
    subscribeAdminLocale,
    getAdminLocaleSnapshot,
    getAdminLocaleServerSnapshot
  );
  const l = labels[locale];

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<"searching" | "asking" | null>(null);
  // The model's view of the conversation; kept in a ref so a search followed
  // by an automatic ask in the same call sees the latest value.
  const conversationRef = useRef<ChatTurn[]>([]);
  const nextId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [items, pending]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const newId = () => nextId.current++;

  /** Search the manual first; call the model only if nothing matches. */
  async function submit(question: string) {
    const text = question.trim();
    if (!text || pending) return;

    setItems((prev) => [...prev, { id: newId(), kind: "user", content: text }]);
    setInput("");
    setPending("searching");

    const controller = new AbortController();
    abortRef.current = controller;
    let results: ManualSearchResult[] = [];
    try {
      const res = await fetch(
        `/api/admin/assistant/search?q=${encodeURIComponent(text)}`,
        { signal: controller.signal }
      );
      if (res.ok) results = ((await res.json()) as { results: ManualSearchResult[] }).results;
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      // Search is only a shortcut: if it fails, ask the model instead.
    } finally {
      setPending(null);
      abortRef.current = null;
    }

    if (results.length > 0) {
      setItems((prev) => [
        ...prev,
        { id: newId(), kind: "manual", question: text, results, asked: false },
      ]);
      return;
    }
    await ask(text);
  }

  /** Put a question to the model and stream its answer. */
  async function ask(question: string, manualItemId?: number) {
    if (pending === "asking") return;
    if (manualItemId !== undefined) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === manualItemId && it.kind === "manual" ? { ...it, asked: true } : it
        )
      );
    }
    setPending("asking");

    const outgoing: ChatTurn[] = [
      ...conversationRef.current,
      { role: "user", content: question },
    ];
    const replyId = newId();
    let reply = "";
    let failed = false;

    const controller = new AbortController();
    abortRef.current = controller;

    const appendToReply = (chunk: string) => {
      reply += chunk;
      setItems((prev) => {
        const existing = prev.find((it) => it.id === replyId);
        if (existing) {
          return prev.map((it) => (it.id === replyId ? { ...it, content: reply } : it));
        }
        return [...prev, { id: replyId, kind: "reply", content: reply }];
      });
    };
    const showError = (message: string) => {
      failed = true;
      setItems((prev) => [...prev, { id: newId(), kind: "reply", content: message, error: true }]);
    };

    try {
      const res = await fetch("/api/admin/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, messages: outgoing }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        showError(data?.error ?? l.failed);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as AssistantStreamEvent;
          if (event.type === "text") appendToReply(event.text);
          else if (event.type === "error") showError(event.message);
        }
      }
      // Failed turns aren't part of the conversation the model sees.
      if (!failed && reply) {
        conversationRef.current = [...outgoing, { role: "assistant", content: reply }];
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") showError(l.failed);
    } finally {
      setPending(null);
      abortRef.current = null;
    }
  }

  function reset() {
    abortRef.current?.abort();
    conversationRef.current = [];
    setItems([]);
    setPending(null);
  }

  const lastIsStreamingReply = pending === "asking" && items.at(-1)?.kind === "reply";

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={l.open}
          className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg transition-transform hover:scale-105 dark:bg-gray-100 dark:text-gray-900"
        >
          <MessageCircleQuestionIcon className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {open && (
        <section
          aria-label={l.title}
          className="fixed right-4 bottom-4 z-50 flex h-[min(600px,calc(100vh-2rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800"
        >
          <header className="flex items-center justify-between border-b px-4 py-3 dark:border-gray-700">
            <h2 className="text-sm font-semibold">{l.title}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={reset}
                aria-label={l.reset}
                title={l.reset}
                className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-gray-100"
              >
                <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={l.close}
                title={l.close}
                className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-gray-100"
              >
                <XIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm leading-relaxed" aria-live="polite">
            <div className="rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-700">{l.greeting}</div>
            {items.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {l.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => submit(s)}
                    className="rounded-full border px-3 py-1 text-left text-xs text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {items.map((it) =>
              it.kind === "user" ? (
                <div key={it.id} className="ml-8 rounded-lg bg-gray-900 px-3 py-2 whitespace-pre-wrap text-white dark:bg-gray-100 dark:text-gray-900">
                  {it.content}
                </div>
              ) : it.kind === "manual" ? (
                <ManualResults
                  key={it.id}
                  item={it}
                  labels={l}
                  disabled={pending !== null}
                  onAsk={() => ask(it.question, it.id)}
                />
              ) : (
                <div
                  key={it.id}
                  className={
                    it.error
                      ? "mr-8 rounded-lg bg-red-50 px-3 py-2 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                      : "mr-8 rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-700"
                  }
                >
                  <Markdown text={it.content} />
                </div>
              )
            )}
            {pending && !lastIsStreamingReply && (
              <div className="mr-8 animate-pulse rounded-lg bg-gray-100 px-3 py-2 text-gray-500 dark:bg-gray-700 dark:text-gray-300">
                {pending === "searching" ? l.searching : l.thinking}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
            className="flex items-end gap-2 border-t p-3 dark:border-gray-700"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // Don't send while a Japanese IME is still composing.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit(input);
                }
              }}
              rows={2}
              maxLength={4000}
              placeholder={l.placeholder}
              aria-label={l.placeholder}
              className="min-h-[2.5rem] flex-1 resize-none rounded-md border px-3 py-2 text-sm outline-none focus:border-gray-500 dark:border-gray-600 dark:bg-gray-900"
            />
            <button
              type="submit"
              disabled={pending !== null || !input.trim()}
              aria-label={l.send}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gray-900 text-white disabled:opacity-40 dark:bg-gray-100 dark:text-gray-900"
            >
              <SendIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
