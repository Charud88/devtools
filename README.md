# Digit88 DevTools

Offline developer utilities for the Digit88 team. Everything runs in your browser — nothing you paste, type or drop is uploaded anywhere.

**Status:** v1.0 — all 83 tools working, in 10 categories. They replace the 134 tools of the original list (duplicates merged; search still finds the old names).

## Open it

1. Unzip the folder anywhere.
2. Double-click `index.html`.

That's it — no install, no server, no internet. It works in current Chrome, Edge, Firefox and Safari.

**One exception:** the HTTP Client sends real requests, so it needs a network connection (and the server must allow cross-origin requests). Every other tool works fully offline.

To serve it for the team instead (internal server, GitHub Pages, Nginx, S3), upload the folder as-is. It is plain static files.

## Using it

| Shortcut | Does |
|---|---|
| `Ctrl/⌘ K` or `/` | Search all tools (also finds old names like "snake_case" or "Base64 Decoder") |
| `Ctrl/⌘ Shift C` | Copy the output |
| `Ctrl/⌘ Shift X` | Clear the input |

Favorites, recent tools and settings are saved in your own browser only.

## Project structure

```
index.html              Single page: shell, sidebar, top bar
assets/css/tokens.css   Digit88 design tokens (colours, type, spacing, radii; light + dark)
assets/css/*.css        Base layout, components, shared tool layout
assets/fonts/           Red Hat Display / Text / Mono (self-hosted, SIL OFL)
assets/img/             Digit88 logo (dark-background version) and favicon
js/registry.js          THE list of tools and categories — everything else is generated from it
js/router.js            Pages: home, category, tool, favorites, recent, settings
js/tool-kit.js          The template every tool plugs into
js/search.js            ⌘K search
js/store.js             Favorites / recent / settings (localStorage)
js/ui.js, js/icons.js   Helpers and the icon set
tools/<category>/<id>.js  One file per tool, loaded only when opened
vendor/                 Libraries, stored locally: jsdiff, JSONPath-Plus, js-yaml, sql-formatter, qrcode-generator,
                        plus d88-*.js helpers written for this project (colour, JWT, HTTP code generation)
tests/smoke_all.py      Opens every tool offline at desktop and phone size and reports problems
```

The site uses plain `<script>` tags and `#/` links (not ES modules or fetch) on purpose: browsers block those when a page is opened straight from disk.

## Adding a tool

1. Create `tools/<category-id>/<tool-id>.js`:

   ```js
   D88.defineTool('my-tool', function (kit) {
     var input  = kit.editor({ title: 'Input', placeholder: 'Paste text', onInput: run });
     var output = kit.editor({ title: 'Output', readonly: true });
     kit.add(kit.panes(input, output));
     function run() { output.set(input.get().toUpperCase()); }
   });
   ```

2. In `js/registry.js`, add (or update) its entry and set `built: true`:

   ```js
   t('my-tool', 'My Tool', 'text-regex', 'One-line description.', 'search keywords', [], true),
   ```

The sidebar, counts, category page, search and home page pick it up automatically.

Kit building blocks: `kit.editor`, `kit.pane`, `kit.panes`, `kit.toolbar`, `kit.seg` (segmented control), `kit.check`, `kit.select`, `kit.button`, `kit.key('mod+enter', fn)`, `kit.errorBox`, `kit.ui.copy / download / toast / pickFile`.

## Testing

```
pip install playwright && playwright install chromium
python tests/smoke_all.py
```

## Design

Built from the **Digit88 Design Sheet** (measured from digit88.com): Red Hat Display / Text / Mono, forest greens `#09201A` / `#051310`, signal orange `#CF3403` (small text) and flame `#FF5519` (large or on dark), sand/mint/taupe/fog tiles with the signature one-big-corner shape (8/8/60/8), no drop shadows, 1200px content width. The dark theme is derived from the forest greens.

The logo file is the dark-background version only, so it sits on the forest sidebar. A light-background logo would be needed for any light surface.
