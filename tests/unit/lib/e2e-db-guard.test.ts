import { describe, it, expect } from "vitest";
import { checkDatabaseTarget } from "../../e2e/db-guard";

const URL_A = "postgresql://u:p@ep-branch-1.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

describe("e2e database guard", () => {
  it("refuses when DATABASE_URL is missing", () => {
    expect(checkDatabaseTarget({}).ok).toBe(false);
  });

  it("refuses when the host is not confirmed", () => {
    const r = checkDatabaseTarget({ DATABASE_URL: URL_A });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toContain("E2E_DB_HOST=ep-branch-1.ap-southeast-1.aws.neon.tech");
  });

  it("refuses when the confirmed host differs", () => {
    const r = checkDatabaseTarget({ DATABASE_URL: URL_A, E2E_DB_HOST: "ep-other.aws.neon.tech" });
    expect(r.ok).toBe(false);
  });

  it("refuses a forbidden host even when confirmed", () => {
    const host = "ep-branch-1.ap-southeast-1.aws.neon.tech";
    const r = checkDatabaseTarget({
      DATABASE_URL: URL_A,
      E2E_DB_HOST: host,
      E2E_FORBIDDEN_DB_HOSTS: `x.neon.tech, ${host.toUpperCase()}`,
    });
    expect(r.ok).toBe(false);
  });

  it("allows a confirmed host, case-insensitively", () => {
    const r = checkDatabaseTarget({
      DATABASE_URL: URL_A,
      E2E_DB_HOST: " EP-BRANCH-1.ap-southeast-1.aws.neon.tech ",
    });
    expect(r).toEqual({ ok: true, host: "ep-branch-1.ap-southeast-1.aws.neon.tech" });
  });
});
