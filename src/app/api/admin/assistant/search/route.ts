import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { canUseAssistant } from "@/server/admin-assistant/access";
import { searchManual } from "@/server/admin-assistant/knowledge";
import { excerpt } from "@/server/admin-assistant/search";

export interface ManualSearchResult {
  id: string;
  title: string;
  excerpt: string;
  body: string;
}

/**
 * Searches the admin user manual locally, with no model call. The assistant
 * widget shows these results first and calls the model only if staff ask.
 */
export async function GET(request: Request) {
  const session = await auth();
  const user = session?.user;
  if (!user || !canUseAssistant(user.roles)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!checkRateLimit(`admin-assistant-search:${user.id}`, { max: 60, windowMs: 60_000 })) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 4000);
  if (!query) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const sections = await searchManual(query, 3);
  const results: ManualSearchResult[] = sections.map((s) => ({
    id: s.id,
    title: s.title,
    excerpt: excerpt(s.body),
    body: s.body,
  }));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } });
}
