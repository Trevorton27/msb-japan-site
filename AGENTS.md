<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Content rules

There are two approved content sources. Know which one governs the text you are touching before you write it.

### Which source wins

- **Japanese public copy: template v1.** The static prototype in [msb-japan-frontend-templates-v1](https://github.com/Trevorton27/msb-japan-frontend-templates-v1) (`site/*.html`) is the approved source for Japanese copy, navigation and information architecture. Trevor approved it on 2026-12-14. It supersedes outline v11 wherever the two cover the same page or element. That repository is read-only: never edit it from here.
- **English public copy: outline v11.** `docs/content-update/content-source.json` (the `.txt` outline is authoritative if they disagree) stays the source for all English copy. It also stays the source for Japanese copy on pages and elements the template does not cover, such as events, store, donations, contact, legal pages and the members portal.
- **Never write English the sources don't contain.** Template v1 is Japanese only. Where a page has no approved English, do not translate it. Leave it untranslated and list it for MSBJ. Use the documented `/en` fallback from `docs/i18n.md` once it exists.
- **Conflicts:** if the two sources disagree on something neither rule settles, flag it and ask. Do not silently choose one.

See `docs/content-update/PLAN.md` for the outline v11 plan. The template migration plan is tracked in `docs/template-v1-*.md` (planned).

### Rules for both sources

- **Copy text verbatim.** Copy every string character for character from its source: the template's rendered text for template copy, and `content-source.json` for outline copy. Do not paraphrase, "improve," re-translate, or fix grammar. If something looks wrong, flag it and leave the source text unchanged.
- **Teaching records stay one per teaching.** The template's `dharma-*` and `link-*` article bodies are database content (`ContentPost`), not page copy. Import them with a targeted, idempotent script, never by hardcoding them in components. Their topic classification comes from the template repo's `docs/teaching-topics.json`.
- **Never render editorial notes.** Anything under `editorialNotes`, plus inline markers such as ［EN: …］, ※ notes, サブメニュー lists, 例） examples, （新設） / (New), → ボタン, and 導入, is builder guidance, not site copy. The same applies to the template's `editorialRationale` fields and to `docs/制作仕様書.md`.
- **Use a separate store per language.** Never put JA and EN in the same string or render path. Japanese renders only on `/ja`, English only on `/en`.
- **Run the coverage check after every content change:** `node scripts/check-content-coverage.mjs` (or `--section <id>`). Lines deliberately not rendered go in `docs/content-update/coverage-ignore.json` with a reason. Target: zero `missing` and zero `partial`. When template copy replaces an outline v11 line, add that line to `coverage-ignore.json` with the reason "superseded by template v1 (approved 2026-12-14)". Coverage for the template itself is planned (a `--source` flag on the same script); until it exists, check template copy against the template HTML by hand.
