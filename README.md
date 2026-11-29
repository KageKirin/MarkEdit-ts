# MarkEdit

MarkEdit is lightweight Markdown editor running on a static web page.

The whole document lives in the page URL: it is compressed, base64url-encoded and stored in the `md` query parameter.

Share the URL, or scan the QR code shown over the preview, to share the document. No server, database or external service is involved.

## ⚡ Getting Started

Open the associated webpage, type Markdown in the left pane and copy the URL from the address bar to share it.

## 🔧 Building and Running

Requires Node.js 20+.

### 🔨 Build the Project

```sh
npm install
npm run build      # bundles everything into dist/
npm run typecheck  # TypeScript checks (app + service worker)
```

`dist/` is a fully static site with no CDN dependencies. Host it anywhere.

### ▶ Running and Settings

```sh
npm run dev        # dev server with rebuild on change: http://localhost:8000
```

The service worker (offline support) is only registered in production builds. To try those locally, serve `dist/` with any static server, e.g. `python3 -m http.server --directory dist`.

Pushing to `main` deploys to GitHub Pages via [.github/workflows/pages.yml](.github/workflows/pages.yml). Enable it under *Settings → Pages → Source: GitHub Actions*.

**Limits:** browsers handle URLs of tens of thousands of characters, but QR codes hold about 2.9 KB. Larger documents still work via the URL, and the QR code is replaced by a note.

## 🤝 Collaborate with My Project

Issues and pull requests are welcome. Please use [conventional commit](https://www.conventionalcommits.org/) messages and keep commits atomic.
