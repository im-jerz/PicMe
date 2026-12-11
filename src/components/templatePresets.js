/**
 * Template presets + geometry shared by the composer preview and the canvas
 * export. Pure data/helpers — no JSX in here.
 */

/** Layouts the user can pick from.
 * `slots` = number of photo frames, `cols`/`rows` = template grid.
 * Optional `spans` lets one frame cover several grid cells (hero layouts). */
export const LAYOUTS = [
  { id: "single", label: "Single", cols: 1, rows: 1, slots: 1 },
  { id: "duo", label: "Duo ×2", cols: 2, rows: 1, slots: 2 },
  { id: "duoStack", label: "Duo stack", cols: 1, rows: 2, slots: 2 },
  { id: "trio", label: "Trio ×3", cols: 3, rows: 1, slots: 3 },
  { id: "strip3", label: "Strip ×3", cols: 1, rows: 3, slots: 3 },
  { id: "strip4", label: "Strip ×4", cols: 1, rows: 4, slots: 4 },
  { id: "strip5", label: "Strip ×5", cols: 1, rows: 5, slots: 5 },
  { id: "strip6", label: "Strip ×6", cols: 1, rows: 6, slots: 6 },
  { id: "grid4", label: "Grid 2×2", cols: 2, rows: 2, slots: 4 },
  { id: "grid6", label: "Grid 2×3", cols: 3, rows: 2, slots: 6 },
  { id: "grid9", label: "Grid 3×3", cols: 3, rows: 3, slots: 9 },
  {
    id: "hero5",
    label: "Hero + 5",
    cols: 3,
    rows: 3,
    slots: 6,
    spans: [
      { col: 1, row: 1, colSpan: 2, rowSpan: 2 },
      { col: 3, row: 1 },
      { col: 3, row: 2 },
      { col: 1, row: 3 },
      { col: 2, row: 3 },
      { col: 3, row: 3 },
    ],
  },
];

/**
 * Template frames — the "border" wrapped around the whole composed layout.
 * `mat` = thickness of the frame (0 = none), `dots`/`tape` add paper deco.
 */
export const TEMPLATE_FRAMES = [
  {
    id: "clean",
    label: "Clean",
    mat: 0,
    matColor: "#FFFFFF",
    radius: 12,
    dots: false,
    tape: false,
    dark: false,
  },
  {
    id: "polaroid",
    label: "Polaroid",
    mat: 36,
    matColor: "#FFFFFF",
    radius: 6,
    dots: false,
    tape: false,
    dark: false,
  },
  {
    id: "ink",
    label: "Ink",
    mat: 22,
    matColor: "#2B1B2E",
    radius: 0,
    dots: false,
    tape: false,
    dark: false,
  },
  {
    id: "scallop",
    label: "Scallop",
    mat: 28,
    matColor: "#FFC2D6",
    radius: 0,
    dots: true,
    tape: false,
    dark: false,
  },
  {
    id: "washi",
    label: "Washi",
    mat: 0,
    matColor: "#FFC2D6",
    radius: 16,
    dots: false,
    tape: true,
    dark: false,
  },
  {
    id: "midnight",
    label: "Midnight",
    mat: 20,
    matColor: "#2B1B2E",
    radius: 20,
    dots: true,
    tape: false,
    dark: true,
  },
];

/** How the uploaded background image is fitted onto the composed canvas. */
export const BACKGROUND_FITS = [
  { id: "cover", label: "Cover" },
  { id: "contain", label: "Contain" },
  { id: "stretch", label: "Stretch" },
];

/**
 * Uploaded background image config.
 * `x`/`y` are the fractional position (0–1) of the image centre on the
 * composed canvas — stored as fractions so it survives layout/frame changes.
 * `blur` is expressed in preview pixels and scaled up for the canvas export.
 */
export const DEFAULT_BACKGROUND = {
  src: "",
  width: 0,
  height: 0,
  fit: "cover",
  zoom: 1,
  x: 0.5,
  y: 0.5,
  opacity: 1,
  blur: 0,
};

const clampNum = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** Rect (composed-canvas px) where the background image is drawn. */
export const bgRect = (bg, canvasW, canvasH) => {
  if (!bg || !bg.src || !bg.width || !bg.height) return null;
  const imgAspect = bg.width / bg.height;
  const canvasAspect = canvasW / canvasH;
  let w;
  let h;
  if (bg.fit === "stretch") {
    w = canvasW;
    h = canvasH;
  } else if (bg.fit === "contain") {
    if (imgAspect >= canvasAspect) {
      w = canvasW;
      h = canvasW / imgAspect;
    } else {
      h = canvasH;
      w = canvasH * imgAspect;
    }
  } else {
    if (imgAspect >= canvasAspect) {
      h = canvasH;
      w = canvasH * imgAspect;
    } else {
      w = canvasW;
      h = canvasW / imgAspect;
    }
  }
  const zoom = clampNum(bg.zoom || 1, 0.1, 4);
  w *= zoom;
  h *= zoom;
  const cx = canvasW * clampNum(bg.x ?? 0.5, 0, 1);
  const cy = canvasH * clampNum(bg.y ?? 0.5, 0, 1);
  return { x: cx - w / 2, y: cy - h / 2, w, h };
};

/** Paint the background image onto a context (opacity + optional blur). */
export const drawBackground = (ctx, img, W, H, bg, blurPx = 0) => {
  const rect = bgRect(bg, W, H);
  if (!rect) return;
  ctx.save();
  ctx.globalAlpha = clampNum(bg.opacity ?? 1, 0, 1);
  if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
};

/**
 * Render the background (with blur + opacity baked in) to an offscreen canvas.
 * Reused by the photo export and every video frame so blur isn't recomputed.
 */
export const renderBackgroundLayer = (img, W, H, bg, blurPx = 0) => {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  drawBackground(canvas.getContext("2d"), img, W, H, bg, blurPx);
  return canvas;
};

/** Paper colours for the composed background. */
export const PAPERS = [
  { id: "cream", label: "Cream", color: "#FFF7EA" },
  { id: "white", label: "White", color: "#FFFFFF" },
  { id: "blush", label: "Blush", color: "#FFE1EC" },
  { id: "butter", label: "Butter", color: "#FFF1CF" },
  { id: "mint", label: "Mint", color: "#DDF6EC" },
  { id: "sky", label: "Sky", color: "#E3F1FF" },
  { id: "ink", label: "Ink", color: "#2B1B2E" },
];

/* Canvas geometry for the composed output. */
export const CELL = 560;
export const PADDING = 28;
export const GAP = 16;
export const FOOTER = 78;
export const FOOTER_HIDDEN = 26;
/* Stickers are stored in the editor's ~800×600 preview space. */
export const STICKER_SPACE_W = 800;
export const STICKER_SPACE_H = 600;

export const INK = "#2B1B2E";
export const PAPER = "#FFF7EA";

/** Which template suits a given number of pics by default. */
const DEFAULT_LAYOUT_FOR_COUNT = {
  1: "single",
  2: "duo",
  3: "strip3",
  4: "grid4",
  5: "strip5",
  6: "grid6",
  7: "grid9",
  8: "grid9",
  9: "grid9",
};

export const layoutFor = (id) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
export const frameFor = (id) =>
  TEMPLATE_FRAMES.find((f) => f.id === id) ?? TEMPLATE_FRAMES[0];
export const paperFor = (id) => PAPERS.find((p) => p.id === id) ?? PAPERS[0];

export const defaultLayoutFor = (count) =>
  DEFAULT_LAYOUT_FOR_COUNT[count] ?? "grid9";

/** Grid placement of every slot (1-based, matching CSS grid lines). */
export const spansFor = (layout) => {
  if (layout.spans) return layout.spans;
  const spans = [];
  for (let i = 0; i < layout.slots; i++) {
    spans.push({
      col: (i % layout.cols) + 1,
      row: Math.floor(i / layout.cols) + 1,
      colSpan: 1,
      rowSpan: 1,
    });
  }
  return spans;
};

export const gridSize = (layout) => ({
  w: layout.cols * CELL + (layout.cols - 1) * GAP,
  h: layout.rows * CELL + (layout.rows - 1) * GAP,
});

/**
 * Size of the whole composed image (and where the photo grid starts inside it)
 * for a layout + frame. Shared by the canvas export and the CSS preview so the
 * two can never drift apart.
 */
export const composedGeometry = (layout, frame, footerH) => {
  const { w: gridW, h: gridH } = gridSize(layout);
  return {
    width: PADDING * 2 + frame.mat * 2 + gridW,
    height: PADDING * 2 + frame.mat * 2 + gridH + footerH,
    gridW,
    gridH,
    ox: PADDING + frame.mat,
    oy: PADDING + frame.mat,
  };
};

/** Rect of one slot in composed-canvas pixels. */
export const cellRect = (layout, index, ox, oy) => {
  const span = spansFor(layout)[index];
  const colSpan = span.colSpan ?? 1;
  const rowSpan = span.rowSpan ?? 1;
  return {
    x: ox + (span.col - 1) * (CELL + GAP),
    y: oy + (span.row - 1) * (CELL + GAP),
    w: CELL * colSpan + GAP * (colSpan - 1),
    h: CELL * rowSpan + GAP * (rowSpan - 1),
  };
};

/** Rounded-rect path (arcTo) — works without ctx.roundRect. */
export const roundRect = (ctx, x, y, w, h, r) => {
  const rr = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
};

export const autoFill = (layoutId, photos) => {
  const layout = layoutFor(layoutId);
  const slots = new Array(layout.slots).fill(null);
  photos.slice(0, layout.slots).forEach((p, i) => {
    slots[i] = p.id;
  });
  return slots;
};

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** Draw any single-path sticker (24×24 art) centred at x/y on a context. */
export const drawStickerArt = (ctx, sticker, x, y, pxSize) => {
  const path = new Path2D(sticker.d);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((sticker.rotation * Math.PI) / 180);
  ctx.scale(pxSize / 24, pxSize / 24);
  ctx.translate(-12, -12);
  ctx.globalAlpha = sticker.opacity;
  ctx.fillStyle = INK;
  ctx.fill(path);
  ctx.restore();
};
