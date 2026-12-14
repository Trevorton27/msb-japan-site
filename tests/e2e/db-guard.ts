// Refuses to run the e2e suite until the person running it has named the
// database it may write to. The specs create and delete events, posts and
// users, and production and preview databases share one Neon project, so a
// stray DATABASE_URL must never be enough on its own.
//
// To run e2e tests, set both:
//   DATABASE_URL  the Neon *branch* to test against
//   E2E_DB_HOST   that same branch's host, typed by hand as confirmation
// Optionally list hosts that must never be used in E2E_FORBIDDEN_DB_HOSTS
// (comma-separated), e.g. the production host.

export type DbGuardResult = { ok: true; host: string } | { ok: false; reason: string };

export function checkDatabaseTarget(env: Record<string, string | undefined>): DbGuardResult {
  const url = env.DATABASE_URL;
  if (!url) {
    return { ok: false, reason: "DATABASE_URL is not set." };
  }

  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return { ok: false, reason: "DATABASE_URL is not a valid URL." };
  }

  const forbidden = (env.E2E_FORBIDDEN_DB_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (forbidden.includes(host)) {
    return { ok: false, reason: `DATABASE_URL points at ${host}, which E2E_FORBIDDEN_DB_HOSTS lists.` };
  }

  const confirmed = env.E2E_DB_HOST?.trim().toLowerCase();
  if (!confirmed) {
    return {
      ok: false,
      reason: `E2E_DB_HOST is not set. The e2e specs write to ${host}. If that is a disposable Neon branch, set E2E_DB_HOST=${host} to confirm.`,
    };
  }
  if (confirmed !== host) {
    return { ok: false, reason: `E2E_DB_HOST (${confirmed}) does not match the DATABASE_URL host (${host}).` };
  }

  return { ok: true, host };
}

export function assertSafeDatabase(env: Record<string, string | undefined> = process.env): void {
  const result = checkDatabaseTarget(env);
  if (!result.ok) {
    throw new Error(`[e2e db guard] Refusing to run: ${result.reason}`);
  }
}
