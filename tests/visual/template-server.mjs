#!/usr/bin/env node
// Serves the vendored template v1 site as the visual-regression reference.
// HTML and CSS come from vendor/template-v1/site; /images/* comes from
// public/images/tpl, the same files the app serves.
//
//   node tests/visual/template-server.mjs [port]   (default 8000)
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const ROOT = process.cwd();
const SITE = join(ROOT, "vendor/template-v1/site");
const IMAGES = join(ROOT, "public/images/tpl");
const PORT = Number(process.argv[2] ?? process.env.TEMPLATE_PORT ?? 8000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function resolve(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0])).replace(/^([/\\])+/, "");
  const [base, rel] = clean.startsWith(`images${sep}`)
    ? [IMAGES, clean.slice(`images${sep}`.length)]
    : [SITE, clean || "index.html"];
  const full = join(base, rel);
  return full.startsWith(base) ? full : null;
}

createServer(async (req, res) => {
  const file = resolve(req.url ?? "/");
  if (!file) {
    res.writeHead(400).end();
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(PORT, () => {
  console.log(`template v1 reference on http://localhost:${PORT}`);
});
