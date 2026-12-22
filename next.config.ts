import type { NextConfig } from "next";
import { securityHeaders } from "@/lib/security/headers";
import { legacyRedirects } from "./prisma/seed-data/legacy-content";

const nextConfig: NextConfig = {
  headers: securityHeaders,
  // The admin dashboard assistant and its manual search read the manual and
  // dashboard source at runtime (src/server/admin-assistant/knowledge.ts).
  outputFileTracingIncludes: {
    "/api/admin/assistant": [
      "./docs/admin dashboard user's manual.md",
      "./src/app/admin/**/*.{ts,tsx}",
      "./src/components/admin/**/*.{ts,tsx}",
      "./src/server/actions/**/*.ts",
      "./src/lib/admin-labels.ts",
      "./src/lib/auth/permissions.ts",
      "./src/lib/validation/schemas.ts",
    ],
    // Manual search (search-first) reads only the manual.
    "/api/admin/assistant/search": ["./docs/admin dashboard user's manual.md"],
  },
  // Preserve inbound links to the old BiND site's .html URLs. The proxy skips
  // paths with a file extension, so these are handled here rather than by the
  // admin-managed Redirect table.
  async redirects() {
    return [
      ...legacyRedirects.map((r) => ({
        source: r.fromPath,
        destination: r.toPath,
        permanent: true,
      })),
      // Template v1: the old single-post indexes of the dharma articles and
      // MSBJ Link are replaced by real archive pages.
      ...[
        ["/ja/teachings/dharma-article", "/ja/blog"],
        ["/ja/teachings/dharma-articles", "/ja/blog"],
        ["/en/teachings/dharma-article", "/en/blog"],
        ["/en/teachings/dharma-articles", "/en/blog"],
        ["/en/teachings/msbj-link-en", "/en/teachings/msbj-link"],
      ].map(([source, destination]) => ({
        source: source!,
        destination: destination!,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
