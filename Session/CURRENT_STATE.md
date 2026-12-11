# Current State — PicMe Photobooth

Last updated: 2026-12-11
Latest session: [session-004](2026-12-11/session-004.md)

## Project Overview
Cute photobooth web app ("PicMe") built with React 18 + Vite + Tailwind CSS.
Single-page app, no backend; all state lives in memory (photos are NOT
persisted across reloads — only the user's shooting settings are, via
localStorage).

## Technology Stack
- React 18.3 (function components, hooks)
- Vite 6.4 (dev server on 0.0.0.0:5191, `allowedHosts: true` for preview hosts)
- Tailwind CSS 3.4 with a custom design system (see below)
- Fonts: **Fraunces** (display) + **Nunito** (body) via Google Fonts
- `package.json` uses an `overrides` pin for `esbuild` (^0.25.0) to keep audit clean on the Vite 6 toolchain

## Design System — "sticker zine scrapbook"
- Palette: `cream` paper base, `ink` deep plum (text/borders/shadows), `pink`
  hot-pink accent, `butter`/`mint`/`sky` supporting accents
- Cards: `bg-white rounded-3xl border-2 border-ink shadow-sticker`; primary
  actions `bg-pink-500 text-white border-2 border-ink shadow-sticker`
- Type: `.font-display` = Fraunces with `font-variation-settings: SOFT 60,
  WONK 1`; `.marker` / `.marker-pink` highlight text; `.tape` washi strip
- **No emoji anywhere** — every icon is hand-made SVG in
  `src/components/Icon.jsx`; stickers are single-path SVG art drawn on canvas
  via `Path2D` (`StickerSelector.jsx` → `STICKERS`, `StickerArt`)
- Body has NO `overflow-hidden` (removed — it blocked page scrolling)

## App Flow (current)
1. **Landing page** (`LandingPage.jsx`) — PicMe intro/CTA; "Open the Booth" →
   setup menu.
2. **Starting menu** (`SetupMenu.jsx`) — **shot count 1–20** (`SHOT_MAX`),
   countdown 3/5/10s, cooldown 3/5/8s; "Start Shooting" → camera mounts
   (permission requested here). Settings persist in `picme-settings` (legacy
   `picme-shot-count` migrated).
3. **Camera** (`Camera.jsx`) — polaroid viewfinder; chosen countdown →
   capture → chosen cooldown → auto next shot; progress bar, cancel round
   (guarded by `cancelledRef` so a cancelled round never restarts),
   tap-to-skip cooldown and tap-to-shoot-now during countdown; settings chips + "Change settings".
4. **Batch editor** (`ImageEditor.jsx`, controlled) — strip, prev/next,
   per-photo filter/border/stickers; last pic → "Choose Layout".
5. **Template composer** (`LayoutComposer.jsx`) — pick a layout, design the
   template, assign pics to slots, ONE composed PNG download
   (`picme-layout-<ts>.png`) + save to gallery (composed pic first with a
   badge, then the individual shots). "Skip — save pics individually"
   preserves the old behavior.
6. **Gallery** — polaroid cards with captions; composed layouts badged (and
   carry their `layout` config); tap to re-edit (single-photo editor keeps its
   Download PNG button).

## Template System (session-006)
- **12 layouts** (`LAYOUTS` in `templatePresets.js`): Single, Duo x2, Duo
  stack, Trio x3, Strip x3/x4/x5/x6, Grid 2x2, Grid 2x3, Grid 3x3, Hero + 5.
  `spans` lets one frame cover several grid cells (Hero + 5 = 2x2 + five 1x1).
  Default per pic count: 1→single … 6→grid6, 7–9→grid9, 10+→grid9.
- **6 template frames** (`TEMPLATE_FRAMES`): Clean, Polaroid, Ink, Scallop
  (polka dots), Washi (tape strips), Midnight (dark). `mat` thickness +
  `matColor` + corner `radius`, drawn on canvas and mirrored in CSS.
- **7 paper colours** (`PAPERS`) for the composed background; dark papers flip
  the caption colour.
- **Editable caption** — text input + show/hide toggle; footer height is
  dynamic (`FOOTER` 78 / `FOOTER_HIDDEN` 26) and part of the geometry.
- **Template stickers** — tap art in the tray, tap the layout to place, drag
  to move (mouse + touch), size/rotation sliders, opacity toggle, remove.
  Stored as **fractions (0–1)** of the composed canvas so they survive
  layout/frame changes.
- **Background image** — upload any image (downscaled to 1600px, stored as a
  data URL); controls: Fit (Cover/Contain/Stretch), Zoom 100–250%, X/Y
  position, Opacity, Blur, drag-to-move mode, reset, remove. Sits behind the
  frame mat and photo cells in both the PNG and video exports. Position stored
  as canvas fractions (`x`/`y` 0–1) like stickers.
- Geometry is computed once in `composedGeometry(layout, frame, footerH)` and
  used by BOTH the canvas export and the CSS preview (percent insets) — the
  cells stay square and the two can never drift.
- Preview CSS mirrors canvas geometry: grid insets use top/side/bottom inset
  percentages (`gridBottomInset` = bottom padding + mat + footer). Preview max
  width scales by column count (360/560/760px, `width: 100%`); export size is
  separate (`CELL` geometry).

## Current Architecture
- `src/components/LandingPage.jsx` — landing page (CTA into setup).
- `src/components/App.jsx` — state: `photos`, `settings`, `started`,
  `session`, `batch`, `editIndex`, `editingId`, `composing`. `handleCapture`
  stores photo + prep video clip per shot; completes round at
  `settings.shotCount`; `handleLayoutSave(dataURL, layoutConfig)` stores the
  composed pic (with `layout` config) + individuals.
- `src/components/templatePresets.js` — **data + geometry only** (no JSX):
  `LAYOUTS`, `TEMPLATE_FRAMES`, `PAPERS`, `BACKGROUND_FITS`,
  `DEFAULT_BACKGROUND`, `composedGeometry`, `gridSize`, `spansFor`,
  `cellRect`, `bgRect`, `roundRect`, `autoFill`, `loadImage`, `drawStickerArt`,
  `drawBackground`, `renderBackgroundLayer`, `defaultLayoutFor`, `layoutFor`,
  `frameFor`, `paperFor`.
- `src/components/LayoutComposer.jsx` — preview + slot assignment +
  `composeCanvas` (CELL 560, PADDING 28, GAP 16) + composed layout video export
  + background image upload/transform/drag.
- `src/components/TemplateStylePanel.jsx` — frame + paper + caption controls.
- `src/components/TemplateBackgroundPanel.jsx` — background upload + fit/zoom/
  position/opacity/blur/move/reset controls.
- `src/components/Icon.jsx` — the SVG icon set (`<Icon name="..." />`)
- `src/components/SetupMenu.jsx` + `ShotCountSelector.jsx` — starting menu
  (`SHOT_MIN`/`SHOT_MAX`/`SHOT_OPTIONS` live in ShotCountSelector)
- `src/components/Camera.jsx` + `CoolDown.jsx` — stream, countdown, cooldown
  auto-continue (`cancelledRef` guard), cancel round
- `src/components/ImageEditor.jsx` — controlled editor; exports
  `filterCSSFor(id)`; `showDownload` / `primaryAction` / `header` /
  `footerNav` / `strip` props
- `src/components/FilterSelector.jsx` / `BorderSelector.jsx` /
  `StickerSelector.jsx` — option pickers (`FILTERS`, `BORDERS`, `STICKERS`)

## Implemented Features
- Starting menu (1–20 pics, countdown, cooldown); settings remembered locally
  with legacy-key migration.
- Auto-sequenced multi-shot rounds with progress bar + safe cancel.
- 3s pre-roll + countdown per shot; tap to shoot now during pre-roll/countdown.
- Per-shot prep video capture (video-only, MediaRecorder) + per-shot video download.
- Batch editing of the whole round.
- 12 template layouts with slot assignment and one composed image download.
- Composed layout video export (1 WebM, grid like photo layout).
- Editable templates: frames, paper colours, captions, draggable template
  stickers, and an uploadable background image with fit/zoom/position/opacity/
  blur controls (baked into PNG and video exports).
- Filters, borders, SVG sticker stamps per photo; gallery with composed/video
  badges and re-editing.
- Full SVG icon system — no emoji in the UI.

## Pending Tasks
- Persist photos across reloads (currently in-memory only).
- Bake borders into exports (composed canvas and per-photo download draw
  filter + stickers only).
- Re-edit a composed layout from the gallery (the `layout` config — now
  including `background` — is already stored on the composed photo).
- Sticker dragging in the per-photo editor (still click-to-toggle-opacity).
- User to review the template designer in a real browser.

## Known Issues / Limitations
- Borders are preview/gallery-only — not in any canvas export.
- Sticker export is monochrome ink (by design, matches the stamp look).
- Template-sticker dragging is mouse/touch-event based (no Pointer Events) —
  very old mobile browsers may not drag.
- Fonts need internet on first load (Google Fonts CDN).
- HMR websocket needs direct access to port 5191; behind some reverse proxies
  a manual refresh may be needed.

## Important Technical Decisions
- Filter/border state stores the option **id**; CSS mapping at render.
- Editor is controlled by App so per-photo edits survive batch navigation.
- A round starts implicitly on the first capture; settings read via refs.
- The starting menu always shows first (camera unmounted until Start).
- The round's output is the composed layout image (one download); individual
  shots are also saved to the gallery.
- Composer render check (`composing && batch`) must come BEFORE the batch
  editor block in App's render.
- Template stickers are stored as canvas fractions, not pixels, so they
  survive layout/frame changes.
- Background image is stored as a downscaled data URL + canvas fractions
  (`x`/`y`), and pre-rendered once to an offscreen canvas for video exports.
- One geometry function (`composedGeometry`) drives canvas + CSS preview; the
  background preview uses `bgRect` percentages so it matches the export.
- Design: paper + ink + hard offset shadows + Fraunces; icons and stickers
  are SVG (Path2D on canvas) — no emoji anywhere.

## Important File References
- `src/components/templatePresets.js` — layouts/frames/papers/background + geometry
- `src/components/LayoutComposer.jsx` — composer + canvas composition + background
- `src/components/TemplateBackgroundPanel.jsx` — background upload + controls
- `src/components/Icon.jsx` — icon set
- `src/components/StickerSelector.jsx` — `STICKERS`, `StickerArt`
- `tailwind.config.js` / `src/index.css` — design tokens
- `Session/2026-12-10/session-001.md` — removed Docker setup
