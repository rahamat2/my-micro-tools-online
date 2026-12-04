# My Micro Tools

**Small Tools. Big Convenience.**

A responsive, single-page collection of 15 everyday tools. Open any tool without leaving the page; calculations and conversions run instantly, and image/PDF files are processed locally in your browser.

## Run locally

Requirements: Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an optimized production build with `npm run build`, run lint checks with `npm run lint`, and run the focused utility/PDF tests with `npm test`.

## Included tools

- **Calculators:** basic calculator with expression history, percentage calculator, age calculator, BMI calculator with metric/imperial units.
- **Converters:** length, weight, and temperature.
- **Text tools:** word counter and case converter.
- **Utilities:** QR code generator for URLs, text, and Wi-Fi; password generator using the browser's cryptographic random number generator.
- **Image tools:** image resizer with aspect-ratio control and PNG/JPG/WebP export.
- **PDF tools:** JPG to PDF, merge PDF, and extract PDF pages or ranges.

Search, category filters, favorites, recently used tools, light/dark mode, responsive layouts, and keyboard-accessible controls are included. Press **Ctrl/⌘ + K** to focus search.

## Privacy

No account or backend is needed. Images and PDFs are read, transformed, and downloaded in the browser; they are never uploaded. Favorites, recent tools, and the theme preference are stored in localStorage. Passwords and file contents are not saved.

## Stack

Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Framer Motion, pdf-lib, and the browser Canvas API.
