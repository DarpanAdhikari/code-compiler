# Drp Compiler

A fast, free online HTML, CSS and JavaScript compiler with a real IDE-style workspace. Write code, preview instantly, inspect console and network activity, test responsive layouts and export a complete project.

- Live site: [compiler.darpanadhikari.com.np](https://compiler.darpanadhikari.com.np)
- Repository: [github.com/DarpanAdhikari/code-compiler](https://github.com/DarpanAdhikari/code-compiler)
- Built by [Darpan Adhikari](https://darpanadhikari.com.np)

![Drp Compiler preview](./public/code-compiler.png)

## Features

- CodeMirror editor with HTML, CSS, JavaScript, JSON and SVG support
- Multi-file project explorer with create, rename and delete
- Live sandboxed preview with responsive device presets, rotate and fullscreen
- Console with log filters, search, timestamps and runtime error capture
- Network inspector for fetch and XHR requests with status, timing and response previews
- Paste2Code conversion for pasted HTML components
- Six starter templates for landing pages, portfolios, dashboards and forms
- Import zip, folder or HTML component
- Export zip project or standalone HTML
- Local autosave with no account required
- Light and dark themes, keyboard shortcuts and mobile layout
- PaaS-style top bar with Project, View, Help and Export menus
- In-workspace guide, FAQ, shortcuts and about dialog — no separate marketing pages
- Auto-run preview toggle with preserved console and network history
- Command palette (`Ctrl/Cmd + K`) for files, panels and project actions
- Emmet abbreviations, inline syntax linting, snippets and `Shift + Alt + F` formatting
- Expandable console objects, preview expression evaluation and jump-to-source error links
- Network request/response headers, replay, mock responses and copy as fetch/curl
- Asset upload with drag-and-drop, folder rename and image/audio/video/font previews
- Local version history with snapshot diffs and restore
- Custom templates saved in the browser
- Public GitHub repository import (branch and subfolder URLs supported)
- Prerendered workspace shell, JSON-LD, sitemap, robots.txt and Open Graph metadata

## Tech stack

- Vite 6, React 18 and TypeScript
- Tailwind CSS v4 and Radix UI primitives
- Zustand for persisted workspace state
- CodeMirror 6 for editing
- Emmet, CodeMirror lint and autocomplete for editor assistance
- Prettier standalone for formatting
- JSZip for import and export
- Vitest and Testing Library

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The compiler workspace is the root page at
`/`; the old `/app` path remains as an alias.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Typecheck, build the client and prerender static routes |
| `npm run preview` | Preview the production build locally |
| `npm run prerender` | Regenerate route HTML, sitemap and robots after a build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run tests in watch mode |

## Project structure

```text
src/
  components/       Shared UI, brand and SEO components
  content/          Templates, FAQ and SEO content
  features/
    compiler/       Preview builder, Paste2Code and formatting
    export/         Zip and standalone HTML import/export
    workspace/      Top bar, editor, preview, console, network, file explorer,
                    command palette, help/history/mock/GitHub dialogs and store
  hooks/            Theme and media-query hooks
  lib/              Utilities, head tags and sitemap helpers
  pages/            Workspace route
  styles/           Tailwind theme and global styles
  test/             Vitest setup
scripts/
  prerender.ts      Static route and sitemap generation
public/
  CNAME             Custom domain
  favicon.svg       DRP monogram
  og-image.png      Social preview image
  site.webmanifest  Web app manifest
legacy/             Preserved original static implementation
```

## Deployment

The site is designed for GitHub Pages with a custom domain.

1. Push the repository to GitHub.
2. In repository settings, open **Pages** and set the source to **GitHub Actions**.
3. Push to `main` or run the **Deploy to GitHub Pages** workflow manually.
4. Set the custom domain to `compiler.darpanadhikari.com.np`.
5. Point a DNS `CNAME` record for `compiler` to `<username>.github.io`.

The `public/CNAME` file keeps the custom domain configured across deployments. `npm run build` writes prerendered HTML for `/`, a `/app` alias, a `404.html` that redirects to the workspace, `sitemap.xml` and `robots.txt` into `dist/`.

## Roadmap

Phase 1 is the browser-based HTML, CSS and JavaScript workspace. Phase 2 will add multi-language execution through the Piston API behind a runner abstraction, keeping the frontend preview flow unchanged.

## License

The platform code is released under the MIT License. See [LICENSE](./LICENSE). The preserved files under `legacy/` retain their original attribution and are included for reference.
# code-compiler
