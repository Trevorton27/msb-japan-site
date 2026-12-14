# Template v1, vendored copy (read-only)

This folder is a frozen copy of
[Trevorton27/msb-japan-frontend-templates-v1](https://github.com/Trevorton27/msb-japan-frontend-templates-v1)
at commit `643b4c1`. It contains:

- `site/*.html` and `site/styles.css`, the approved design and Japanese copy
- `docs/teaching-topics.json`, the topic classification for the 30 teachings

The template's images live in `public/images/tpl/` instead of here, so that
the app and the visual-regression harness serve the same files.

## Who uses this copy

- **The visual-regression harness** (`tests/visual/`) serves these files as
  the reference.
- **The teaching import script** reads the article bodies and
  `teaching-topics.json` from here.

## Rules

- **Never edit these files.** If the template changes upstream, re-copy the
  whole folder and update the commit hash above.
- **Never import these files from `src/`.** Page copy is ported into the app's
  own content stores. See `AGENTS.md`.
