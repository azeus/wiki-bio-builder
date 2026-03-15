# wiki-bio-builder

> Build an encyclopedia-style personal biography page and export it as a standalone HTML file, Markdown, JSON, JSX, or TSX.

Live at [azoodle.com](https://azoodle.com/tools/wiki-bio-builder)

---

## Overview

Bio Wiki Builder lets you create an encyclopedia-style personal biography page. Fill in sections like early life, career, and achievements — add a personal infobox, upload a profile photo, choose from multiple Wikipedia-inspired themes, and download your bio as a fully standalone HTML file that runs without any server or dependencies. Alternatively export as Markdown, JSON, React JSX, or TypeScript TSX.

---

## Features

- Wikipedia-style infobox (name, born, nationality, occupation, known for — fully customisable fields)
- Profile photo upload with drag-and-drop support
- Multiple content sections with rich text editing (bold, italic, citation footnotes)
- Heading levels: h2 (Section), h3 (Subsection), h4 (Sub-subsection)
- Section reordering with up/down controls
- References list with automatic footnote linking (`[1]`, `[2]` in text → links to reference)
- External links section
- Auto-generated Wikipedia-style Table of Contents (when 2+ sections)
- Multiple visual themes:
  - Classic Wikipedia (Vector skin — matches Wikipedia exactly)
  - Minimal (clean white, reduced visual weight)
  - Dark mode
- Live preview in an iframe that updates as you type
- 5 export formats:
  - `.html` — standalone page with all CSS inline, works offline in any browser
  - `.md` — Markdown for GitHub, Notion, blog platforms
  - `.json` — structured data for import into other tools
  - `.jsx` — React component with inline styles
  - `.tsx` — TypeScript React component
- No backend, no accounts, no data leaves the browser

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Preview | HTML `<iframe srcDoc>` |
| Export | Browser `Blob` + `URL.createObjectURL` |

---

## Source Files

```
src/
  app/
    tools/
      wiki-bio-builder/
        page.tsx          # Complete tool — editor, preview, and all export generators
```

No API routes required. The tool is entirely client-side.

---

## How to Integrate into a Next.js Project

1. Copy `src/app/tools/wiki-bio-builder/page.tsx` into your Next.js 14 App Router project at `app/tools/wiki-bio-builder/page.tsx` (or any route you prefer).
2. No environment variables or npm packages beyond Next.js itself are required.
3. The component imports a `Footer` from `@/components/Footer` — replace with your own or remove.
4. The editor uses CSS custom properties from the parent app. Add these to your global stylesheet:

```css
:root {
  --cream: #F5F2EA;
  --sand: #D4C8B0;
  --terracotta: #A85D3C;
  --deep-brown: #3E2A1E;
  --mid-brown: #6B4F3A;
  --text-light: #9A8878;
  --warm-white: #FDFAF5;
}
```

### Dependencies

No additional npm packages required:

```bash
npm install next react react-dom typescript
```

---

## Exported HTML Structure

The generated HTML file is a complete, self-contained page modelled on Wikipedia's Vector skin. It includes:

- `<h1 class="firstHeading">` for the article title
- `<table class="infobox vcard">` for the sidebar infobox
- `<div id="toc">` for the table of contents
- Section headings with `mw-heading` wrapper divs and anchor IDs
- `<sup class="reference">` inline citations linked to a references list
- All CSS inlined in a `<style>` tag — no external dependencies

---

## License

MIT License

Copyright (c) 2024 azeus

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
