# PicMe — Photobooth

**A cute, sticker-zine photobooth that runs entirely in the browser.** Shoot a round, edit every frame, then compose the shots into one printable layout — filters, stickers, frames, backgrounds and all.

[![Live Demo](https://img.shields.io/badge/Live_Demo-p1cme.netlify.app-FF3D84?logo=netlify&logoColor=white)](https://p1cme.netlify.app/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)

**Live demo:** [https://p1cme.netlify.app/](https://p1cme.netlify.app/)

> **Privacy first:** there is no backend. Photos and videos never leave the device — everything is captured, edited and exported locally in the browser.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [App Flow](#app-flow)
- [Project Structure](#project-structure)
- [Design System](#design-system)
- [Browser Requirements](#browser-requirements)
- [Known Limitations](#known-limitations)
- [Credits](#credits)

---

## Features

### Booth
- **Setup before shooting** — choose the number of pictures, countdown and cooldown first.
- **1–20 pictures per round**, with your last settings remembered in `localStorage`.
- **Countdown** (3 / 5 / 10 s) and **cooldown** (3 / 5 / 8 s) per shot.
- **Auto-sequenced rounds** — countdown → capture → cooldown → next shot.
- **Round progress bar**, tap-to-shoot during the countdown, tap-to-skip the cooldown, and a safe **cancel round**.
- **Per-shot prep video** captured with `MediaRecorder` (downloadable per shot).

### Photo Editing
- **7 filters** — Warm, Cool, Vintage, B&W, Pastel, Retro, Soft.
- **7 border styles** — Pink, Rainbow, Hearts, Sparkle, Vintage, Polaroid, Doodle.
- **14 hand-drawn SVG sticker stamps** — tap to place, toggle opacity.
- Batch editing with a thumbnail strip and prev/next navigation.

### Template Designer
- **12 layouts** — Single, Duo ×2, Duo stack, Trio, Strip ×3, Strip ×4, Strip ×5, Strip ×6, Grid 2×2, Grid 2×3, Grid 3×3, Hero + 5.
- **6 template frames** — Clean, Polaroid, Ink, Scallop, Washi, Midnight.
- **7 paper colours**, plus an editable caption (show/hide).
- **Template stickers** — tap to place, drag to move, size/rotation/opacity controls.
- **Uploadable background image** — fit (cover/contain/stretch), zoom, X/Y position, drag-to-move, opacity and blur.
- **Slot assignment** — tap a picture, tap a slot; swap, clear or auto-fill.
- **One-click composed PNG** and a **composed layout video** (WebM) with the same design.

### Gallery
- Polaroid-style cards with captions.
- Composed layouts are badged and keep their layout config.
- Re-edit any single photo from the gallery.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| UI | React 18 (function components + hooks) |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 with a custom design system |
| Media | MediaDevices / MediaRecorder / Canvas 2D |
| State | React state + `localStorage` for settings only |
| Fonts | [Fraunces](https://fonts.google.com/specimen/Fraunces) + [Nunito](https://fonts.google.com/specimen/Nunito) |

No router, no state library, no backend.

---

## Getting Started

**Try it live:** [https://p1cme.netlify.app/](https://p1cme.netlify.app/)

### Prerequisites
- **Node.js 18+** and npm
- A modern browser with camera access
- A webcam (or a browser that can simulate one)

### Install & run

```bash
# clone the repository
git clone https://github.com/<your-username>/PicMe.git
cd PicMe

# install dependencies
npm install

# start the dev server
npm run dev
```

Open **http://localhost:5191**.

The dev server listens on `0.0.0.0:5191` and allows external preview hosts, so you can also open it from another device on your network.

### Production build

```bash
npm run build     # outputs to dist/
npm run preview   # preview the production build locally
```

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5191 |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Serve the production build locally |

---

## App Flow

1. **Landing** — intro and CTA into the booth.
2. **Setup menu** — shot count, countdown and cooldown.
3. **Camera** — viewfinder, countdown, capture, cooldown, progress and cancel.
4. **Batch editor** — edit each shot (filter, border, stickers).
5. **Template composer** — pick a layout, design the template (frame, paper, caption, stickers, background), assign pictures to slots, then export.
6. **Gallery** — review everything and re-edit single photos.

---

## Project Structure

```text
PicMe/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.jsx
│   ├── index.css
│   └── components/
│       ├── App.jsx                  # App state, round flow, gallery
│       ├── LandingPage.jsx          # Intro / CTA
│       ├── SetupMenu.jsx            # Shot count, countdown, cooldown
│       ├── ShotCountSelector.jsx    # 1–20 picture selector
│       ├── Camera.jsx               # Viewfinder + capture + round flow
│       ├── CoolDown.jsx             # Cooldown screen
│       ├── ImageEditor.jsx          # Per-photo editor (filter/border/stickers)
│       ├── FilterSelector.jsx       # Filter options
│       ├── BorderSelector.jsx       # Border options
│       ├── StickerSelector.jsx      # Sticker art (STICKERS, StickerArt)
│       ├── LayoutComposer.jsx       # Template composer + canvas/video export
│       ├── templatePresets.js       # Layouts, frames, papers, background, geometry
│       ├── TemplateStylePanel.jsx   # Frame / paper / caption controls
│       ├── TemplateBackgroundPanel.jsx # Background image upload + controls
│       ├── TemplateStickerPanel.jsx # Template sticker tray + placed list
│       └── Icon.jsx                 # Hand-made SVG icon set
└── Session/                         # Internal development notes (AI session knowledge base)
```

---

## Design System

The UI follows a **"sticker zine scrapbook"** look:

- Warm **cream** paper base, deep-plum **ink** borders and hard offset shadows.
- Signature **hot pink** accent, with butter/mint/sky supporting colours.
- **Fraunces** display type + **Nunito** body type.
- Polaroid-style viewfinder, washi-tape accents, chunky rounded cards.
- **No emoji** in the UI — every icon is a hand-drawn SVG, and sticker art is drawn on canvas with `Path2D`.

---

## Browser Requirements

- **Camera access** uses `getUserMedia`, which requires `localhost` or HTTPS.
- **Video exports** use `MediaRecorder` (best support in Chrome/Edge/Firefox).
- **Canvas blur** uses `ctx.filter`; on older browsers the background exports unblurred.
- Google Fonts are loaded from the CDN, so the first load needs internet access.

---

## Known Limitations

- Photos and videos are **in-memory only** — they are not persisted across page reloads.
- Borders are **preview/gallery-only**; they are not baked into exported images.
- Re-editing a **composed layout** from the gallery is not implemented yet (the layout config is already stored on the composed photo).
- Template background and sticker dragging rely on mouse/touch events and may not work on very old mobile browsers.

---

## Credits

- Fonts: **Fraunces** and **Nunito** via Google Fonts.
- Icons and stickers: hand-drawn SVG artwork made for this project.
