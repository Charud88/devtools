<p align="center">
  <img src="docs/images/banner.png" alt="Digit88 DevTools — 83 developer tools that run offline in your browser" width="100%">
</p>

<p align="center">
  <img alt="83 tools" src="https://img.shields.io/badge/tools-83-FF5519?style=flat-square">
  <img alt="10 categories" src="https://img.shields.io/badge/categories-10-4C956C?style=flat-square">
  <img alt="Works offline" src="https://img.shields.io/badge/works-offline-09201A?style=flat-square">
  <img alt="No build step" src="https://img.shields.io/badge/build_step-none-35555E?style=flat-square">
  <img alt="No tracking" src="https://img.shields.io/badge/tracking-none-CF3403?style=flat-square">
  <img alt="Version 1.0" src="https://img.shields.io/badge/version-1.0-121212?style=flat-square">
</p>

<p align="center">
  <strong>Every developer tool. Offline. Private.</strong><br>
  83 everyday engineering utilities — encoding, JSON, regex, HTTP, keys and tokens, SQL, design and Git —<br>
  in one fast, searchable toolkit that runs entirely in your browser.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#whats-inside">What’s inside</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#privacy--security">Privacy</a> ·
  <a href="#adding-a-tool">Add a tool</a>
</p>

---

## Why

Developers paste tokens, customer data, configs and keys into random websites every day to format, decode or convert them. **Digit88 DevTools** gives the team one trusted place for those jobs, with a simple guarantee: **nothing you paste, type or drop is ever uploaded.** Every tool runs locally in your browser, works without an internet connection, and needs no install, account or build step.

## Highlights

- **83 tools in 10 categories.** Consolidated from a 134-tool catalogue, with duplicates merged into single tools that have modes. Search still finds the old names, such as `snake_case` or `Base64 Decoder`.
- **Private by design.** No servers, analytics, cookies or trackers. All processing uses browser APIs, including Web Crypto for hashing, signing and key generation.
- **Works offline.** Unzip it and double-click `index.html`. It needs no server and no network connection.
- **Fast to find things.** Press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> to search everything. Each category page offers sorting and “works with” filters, and you can keep favourites and recent tools.
- **Built in the Digit88 design language.** It uses Red Hat Display, Text and Mono, the forest and signal-orange palette, the signature one-big-corner tiles, and both light and dark themes.
- **Works on every screen size.** The layout adapts from desktops to phones, with a bottom navigation bar on mobile.
- **Easy to extend.** Each tool is one file. Add the file plus one line in the registry, and the sidebar, search and counts update automatically.

## Quick start

**Use it offline**

1. Download this repository: **Code → Download ZIP**.
2. Unzip it anywhere.
3. Double-click **`index.html`**.

**Host it for your team.** The site is plain static files, so any static host can serve it as-is, including GitHub Pages, Nginx, Apache, S3 and internal web servers.

```bash
# Optional: preview with a local server instead of opening the file directly
python3 -m http.server 8080   # then open http://localhost:8080
```

**Browser support:** current Chrome, Edge, Firefox and Safari. Ed25519 key generation needs a recent browser; ECDSA and RSA work everywhere.

## What’s inside

<details>
<summary><strong>Text & Regex</strong> — 9 tools</summary>

| Tool | What it does |
|---|---|
| **Regex Tester** | Live matching with flags, capture groups and replace preview. |
| **Regex Patterns** | Ready-made patterns for emails, URLs, dates, IPs and more. |
| **Regex Escape** | Escape special characters so text matches literally. |
| **Regex Splitter** | Split text into a list on any regular expression. |
| **Regex Match Extractor** | Pull every match or capture group into a clean list. |
| **Diff Checker** | Side-by-side and inline differences between two texts. |
| **Case Converter** | Every naming case at once: camel, Pascal, snake, kebab, constant and more. |
| **Slug Generator** | Turn titles into clean, URL-safe slugs. |
| **Whitespace Visualizer** | Reveal tabs, non-breaking spaces and invisible characters. |

</details>

<details>
<summary><strong>Encoding & Decoding</strong> — 10 tools</summary>

| Tool | What it does |
|---|---|
| **Base64 Encode / Decode** | Encode or decode text and files, including data URLs and URL-safe Base64. |
| **URL Encode / Decode** | Percent-encode or decode text, components and full URLs. |
| **HTML Entities Encode / Decode** | Escape text into HTML entities and back again. |
| **Text ⇄ Bytes** | Text as UTF-8 bytes in hex, binary, octal or decimal — and back. |
| **Unicode Escape Converter** | Convert between text, \u escapes and U+ code points. |
| **Base32 Encode / Decode** | RFC 4648 Base32, as used for TOTP secrets. |
| **ROT13** | Rotate letters by 13 (or any amount) — reversible. |
| **Morse Code Translator** | Translate text to Morse code and back. |
| **Unicode Character Inspector** | Code point, category, escapes and UTF-8/16 bytes of every character. |
| **Image to Base64** | Turn an image into a Base64 data URI for CSS or HTML. |

</details>

<details>
<summary><strong>JSON, YAML & XML</strong> — 9 tools</summary>

| Tool | What it does |
|---|---|
| **JSON Studio** | Format, minify, validate, sort keys and explore JSON as a tree. |
| **JSON Diff** | Compare two JSON documents, ignoring key order. |
| **JSON Schema Generator** | Infer a JSON Schema from sample data. |
| **JSON Flatten / Unflatten** | Nested objects to dot-path keys and back. |
| **JSON Escape / Unescape** | Turn text into a JSON string literal and back. |
| **JSONPath Tester** | Query JSON with JSONPath expressions and filters. |
| **JSON to TypeScript** | Generate TypeScript interfaces from a JSON sample. |
| **YAML Formatter & Converter** | Validate and format YAML, and convert YAML ⇄ JSON. |
| **XML Formatter & Validator** | Pretty-print, minify and check XML is well-formed. |

</details>

<details>
<summary><strong>Web, URL & HTTP</strong> — 13 tools</summary>

| Tool | What it does |
|---|---|
| **URL Parser** | Split a URL into its parts and decode every query parameter. |
| **Query String Builder** | Build a correctly encoded query string from key–value pairs. |
| **URL Cleaner** | Strip UTM and other tracking parameters from links. |
| **UTM Link Builder** | Build campaign URLs with UTM parameters. |
| **HTTP Client** | Send HTTP requests from the browser (needs a connection). |
| **cURL Converter** | Turn a cURL command into fetch, Axios, Python or Go code. |
| **Request Code Generator** | Build a request in a form and get cURL, fetch, Axios or HTTPie. |
| **HTTP Status Codes** | Every status code with its meaning and when to use it. |
| **HTTP Headers Reference** | What common request and response headers do. |
| **MIME Type Lookup** | Find a MIME type by extension, or the reverse. |
| **User-Agent Inspector** | Parse a user-agent into browser, engine, OS and device. |
| **Browser Info** | Screen, features and capabilities of this browser. |
| **Keyboard Inspector** | See key, code and modifiers for any key press. |

</details>

<details>
<summary><strong>Security, Keys & IDs</strong> — 7 tools</summary>

| Tool | What it does |
|---|---|
| **JWT Decoder** | Read JWT headers and claims and verify HMAC signatures. |
| **JWT Generator / Signer** | Sign JWTs with HMAC, RSA or ECDSA keys. |
| **Hash Generator** | SHA-1/256/384/512 and HMAC of text or files, for checksums. |
| **Random String & Secret Key** | Random strings and 256-bit secrets from a secure source. |
| **2FA Code Generator (TOTP)** | Live authenticator codes and setup QR codes. |
| **Key Pair Generator** | RSA, Ed25519 and ECDSA keys in PEM or OpenSSH format. |
| **UUID & Nano ID Generator** | UUID v4, time-ordered v7 and short URL-safe Nano IDs. |

</details>

<details>
<summary><strong>Design & UI</strong> — 10 tools</summary>

| Tool | What it does |
|---|---|
| **Color Converter** | Pick and convert HEX, RGB, HSL, HSV and OKLCH. |
| **Contrast Checker** | WCAG contrast ratio and pass/fail for text sizes. |
| **CSS clamp() Generator** | Fluid sizes that scale between two viewport widths. |
| **CSS Unit Converter** | Convert px, rem, em, vw, vh, vmin and vmax. |
| **8px Grid Calculator** | Snap sizes and spacing to a grid. |
| **Golden Ratio Calculator** | Split sizes by φ and build a type scale. |
| **Favicon & App Icon Generator** | Favicons and iOS/Android icon sets from one image or letter. |
| **Image Sprite Sheet Generator** | Pack images into one PNG with CSS and JSON coordinates. |
| **Placeholder Image Generator** | Dummy images in any size and format. |
| **Open Graph Image** | 1200×630 link-preview images for sharing. |

</details>

<details>
<summary><strong>System, Network & Time</strong> — 10 tools</summary>

| Tool | What it does |
|---|---|
| **Timestamp Converter** | Unix time, ISO 8601 and time zones — with the live current time. |
| **Cron Expression Helper** | Explain cron schedules in plain words and preview the next runs. |
| **Subnet / CIDR Calculator** | Network, broadcast, host range and mask — and split into subnets. |
| **IP Range to CIDR** | Smallest set of CIDR blocks covering an IP range. |
| **IPv6 Calculator** | Compress, expand and analyse IPv6 addresses. |
| **IP Address Converter** | IPv4 as integer, hex, binary and mapped IPv6. |
| **chmod Calculator** | Unix permissions as checkboxes, octal, symbolic and umask. |
| **Number Base Converter** | Convert numbers between any bases from 2 to 36. |
| **ASCII Table** | All 128 ASCII characters in decimal, hex, octal and binary. |
| **Hex Viewer** | Raw file bytes in hex and ASCII, with search. |

</details>

<details>
<summary><strong>SQL & Mock Data</strong> — 4 tools</summary>

| Tool | What it does |
|---|---|
| **SQL Formatter** | Format or minify SQL for Postgres, MySQL, SQL Server and more. |
| **SQL INSERT Generator** | INSERT and CREATE TABLE statements from CSV, JSON or a form. |
| **SQL IN Clause Generator** | Turn a list of values into a quoted IN (…) clause. |
| **Mock Data Generator** | Realistic test data as JSON, CSV, SQL or TypeScript. |

</details>

<details>
<summary><strong>Frontend Code</strong> — 5 tools</summary>

| Tool | What it does |
|---|---|
| **HTML Formatter & Minifier** | Indent HTML consistently, or strip whitespace and comments. |
| **CSS Formatter & Minifier** | Format CSS rules and media queries, or minify safely. |
| **Code Playground** | Run HTML, CSS and JavaScript in a sandbox with a console. |
| **Code to Image** | Syntax-highlighted code screenshots for docs and slides. |
| **HTML to PDF** | Print sanitised HTML to a PDF. |

</details>

<details>
<summary><strong>Git & Versioning</strong> — 6 tools</summary>

| Tool | What it does |
|---|---|
| **Git Command Reference** | Everyday git commands and "how do I undo…" recipes. |
| **.gitignore Generator** | Combine templates for languages, frameworks and editors. |
| **Conventional Commit Builder** | Commit messages with type, scope and breaking changes. |
| **Git Branch Name Generator** | Clean branch names from a ticket ID and description. |
| **SemVer Calculator** | Parse, compare and bump versions, and test npm ranges. |
| **GitHub URL Parser** | Owner, repo, branch, path and raw/download links from any GitHub URL. |

</details>


## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/images/home.png" alt="Home page with search, stats and categories"><br><sub><b>Home:</b> search, shortcuts and all categories.</sub></td>
    <td width="50%"><img src="docs/images/category.png" alt="Category page with featured tools and filters"><br><sub><b>Category page:</b> featured tools, sorting and “works with” filters.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/json-studio.png" alt="JSON Studio formatting and tree view"><br><sub><b>JSON Studio:</b> format, validate (with exact line and column), and tree view.</sub></td>
    <td><img src="docs/images/search.png" alt="Command palette search"><br><sub><b>Search everything</b> with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd>.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/dark-diff.png" alt="Diff Checker in dark theme"><br><sub><b>Dark theme:</b> side-by-side Diff Checker.</sub></td>
    <td><img src="docs/images/dark-totp.png" alt="2FA code generator with QR code"><br><sub><b>2FA (TOTP):</b> live codes and a setup QR code.</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/images/mobile.png" alt="Mobile layout: home, category and tool" width="80%"><br><sub>Mobile layout with bottom navigation.</sub></p>

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> or <kbd>/</kbd> | Search all tools |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>Shift</kbd> <kbd>C</kbd> | Copy the output |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>Shift</kbd> <kbd>X</kbd> | Clear the input |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>Enter</kbd> | Run, swap or regenerate (where the tool supports it) |
| <kbd>Esc</kbd> | Close search or the mobile menu |

## Privacy & security

- **No network calls.** Tools never send your data anywhere. The **HTTP Client** is the one exception, and it exists to send the request you build to the address you type.
- **No storage of your data.** Inputs live only in the open tab. The only things saved in your browser’s `localStorage` are your favourites, recent tools and theme.
- **Cryptography uses the browser.** Hashes, HMAC, JWT signing and verification, TOTP, and RSA/ECDSA/Ed25519 key generation all use the Web Crypto API with `crypto.getRandomValues`. MD5 and SHA-1 are provided for checksums only.
- **Untrusted code stays sandboxed.** The Code Playground runs your snippet in a sandboxed iframe that has no network access by default. HTML to PDF removes scripts and event handlers before it shows a preview.
- **Libraries are pinned and stored locally** in `vendor/` (see [third-party licences](LICENSE-THIRD-PARTY.md)).

## Project structure

```text
index.html                 Single page: sidebar, header, router outlet
assets/css/                tokens.css (Digit88 design tokens), base, components, nav, tool layout
assets/fonts/              Red Hat Display / Text / Mono (self-hosted, SIL OFL)
assets/img/                Digit88 logo, mark and favicon
js/registry.js             The list of tools and categories; everything else is generated from it
js/router.js               Pages: home, category, all tools, tool, favourites, recent, settings
js/tool-kit.js             The shared template every tool plugs into
js/search.js               Ctrl/⌘ K search
js/store.js · ui.js        Favourites/recent/settings, and shared helpers (copy, download, ZIP, crypto utils)
tools/<category>/<id>.js   One file per tool, loaded only when it is opened
vendor/                    Pinned third-party libraries plus d88-*.js shared helpers
tests/smoke_all.py         Opens every tool offline at desktop and phone size
docs/images/               README images
```

The site deliberately uses plain `<script>` tags and `#/` routes rather than ES modules or `fetch`, because browsers block those when a page is opened directly from disk. That is what lets it run offline from a ZIP.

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

2. Register it in `js/registry.js`:

   ```js
   t('my-tool', 'My Tool', 'text-regex', 'One-line description.', 'search keywords'),
   ```

That’s it. The sidebar, category pages, counts and search pick it up automatically.

**Building blocks:** `kit.editor`, `kit.pane`, `kit.outPane`, `kit.panes`, `kit.toolbar`, `kit.row`, `kit.seg`, `kit.check`, `kit.select`, `kit.field`, `kit.button`, `kit.patternBar`, `kit.key('mod+enter', fn)`, plus `kit.ui.copy / download / zip / toast / pickFile`.

## Testing

```bash
pip install playwright && playwright install chromium
python tests/smoke_all.py
```

The smoke test opens all 83 tools from disk with networking disabled, at desktop (1440 px) and phone (390 px) widths. It fails if any tool throws an error, doesn’t render, or overflows the screen.

## Design

The look follows the **Digit88 Design Sheet**, which was measured from digit88.com:

| Token | Value | Use |
|---|---|---|
| Forest | `#09201A` / `#051310` | Sidebar, hero, dark theme |
| Signal orange | `#CF3403` | Small accent text, such as eyebrows and links |
| Flame | `#FF5519` | Large display marks, and accents on dark backgrounds |
| Sand · Mint · Taupe · Fog | `#E3E0D2` `#B7D5C4` `#DED5C9` `#AEBBBF` | Tiles and featured cards |
| Type | Red Hat Display · Text · Mono | Headings and body · navigation and labels · code |
| Shape | 8 / 8 / 60 / 8 px corner radius | The signature “one big corner” tile |

All tokens live in [`assets/css/tokens.css`](assets/css/tokens.css). Change them there, and the whole site follows.

## Credits & licences

Built for the Digit88 engineering team. Fonts: Red Hat (SIL Open Font License). Libraries: jsdiff, JSONPath-Plus, js-yaml, sql-formatter and qrcode-generator, all under permissive licences. See [LICENSE-THIRD-PARTY.md](LICENSE-THIRD-PARTY.md).

The Digit88 name and logo are trademarks of Digit88 Technologies.
