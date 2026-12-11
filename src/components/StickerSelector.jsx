import React from "react";
import Icon from "./Icon";

/**
 * Stickers are single-path SVG art (24×24, filled) so the exact same artwork
 * can be drawn on a canvas with Path2D — no emoji anywhere.
 */
export const STICKERS = [
  {
    id: "star",
    label: "Star",
    d: "M12 2.4l2.76 5.9 6.44.68-4.8 4.36 1.32 6.4L12 16.6l-5.72 3.14 1.32-6.4-4.8-4.36 6.44-.68z",
  },
  {
    id: "heart",
    label: "Heart",
    d: "M12 20.6C7 16.8 3.6 13.8 3.6 10.2A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 8.4 2.6c0 3.6-3.4 6.6-8.4 10.4z",
  },
  {
    id: "flower",
    label: "Flower",
    d: "M9.4 7a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M14.16 10.45a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M12.34 16.05a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M6.46 16.05a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M4.64 10.45a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0M9.8 12a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0",
  },
  {
    id: "sparkle",
    label: "Sparkle",
    d: "M12 2.2c.8 4.7 2.9 6.8 7.6 7.6-4.7.8-6.8 2.9-7.6 7.6-.8-4.7-2.9-6.8-7.6-7.6 4.7-.8 6.8-2.9 7.6-7.6z",
  },
  {
    id: "crown",
    label: "Crown",
    d: "M4 18.2h16V21H4zM4.6 10.2L3.2 17.8 9 14.2l3 3.2 3-3.2 5.8 3.6-1.4-7.6z",
  },
  {
    id: "bow",
    label: "Bow",
    d: "M12 8.6a3.1 3.1 0 1 0-2.8-4.6A3.1 3.1 0 0 0 12 8.6zM12 8.6a3.1 3.1 0 1 1 2.8-4.6A3.1 3.1 0 0 1 12 8.6zM11.2 9h1.6l-.8 7.6z",
  },
  {
    id: "cloud",
    label: "Cloud",
    d: "M6.8 17.6a4.1 4.1 0 0 1-.5-8.2A5.6 5.6 0 0 1 16.8 9a4.3 4.3 0 0 1 .9 8.6z",
  },
  {
    id: "bolt",
    label: "Bolt",
    d: "M13.4 2.4L5 13.6h5l-1.8 8 9.8-11.4h-5.4z",
  },
  {
    id: "moon",
    label: "Moon",
    d: "M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8 8.6 8.6 0 1 0 20.2 14.6z",
  },
  {
    id: "candy",
    label: "Candy",
    d: "M12 6.6a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zM11 15.8h2V21h-2z",
  },
  {
    id: "berry",
    label: "Berry",
    d: "M12 3.4l3.3 2.7H8.7zM12 21c-4.3 0-7-2.9-7-6.5 0-3.7 3.1-7.6 7-7.6s7 3.9 7 7.6c0 3.6-2.7 6.5-7 6.5z",
  },
  {
    id: "butterfly",
    label: "Butterfly",
    d: "M12 8.4C10.8 5 7.4 3 4.8 3.6 2.2 4.2 1.6 7 2.8 9.8c1.2 2.8 3.8 4.4 6 4.8-2.2.4-4.8 2-6 4.8-1.2 2.8-.6 5.6 2 6.2 2.6.6 6-1.4 7.2-4.8zM12 8.4c1.2-3.4 4.6-5.4 7.2-4.8 2.6.6 3.2 3.4 2 6.2-1.2 2.8-3.8 4.4-6 4.8 2.2.4 4.8 2 6 4.8 1.2 2.8.6 5.6-2 6.2-2.6.6-6-1.4-7.2-4.8zM11.3 8.2h1.4l-.7 12z",
  },
  {
    id: "flame",
    label: "Flame",
    d: "M12 21.2c-4 0-7.2-2.9-7.2-6.7 0-4.6 5.1-6.2 5.1-10.8 2.6 1.6 4.1 4.1 4.1 6.2 1.5-1 2-2.6 2-4.1 2.6 2.6 3.2 5.2 3.2 8.7 0 3.8-3.2 6.7-7.2 6.7z",
  },
  {
    id: "rainbow",
    label: "Rainbow",
    d: "M2.2 18.2a9.8 9.8 0 0 1 19.6 0h-3.6a6.2 6.2 0 0 0-12.4 0zM8.4 18.2a3.6 3.6 0 0 1 7.2 0z",
  },
];

/** Render sticker artwork as inline SVG (used in the tray, previews, buttons). */
export function StickerArt({ d, className = "", style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

export default function StickerSelector({ onAddSticker }) {
  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="sparkles" size={17} className="text-pink-500" />
        Add Stickers
      </h3>
      <div className="grid grid-cols-5 gap-2">
        {STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            onClick={() => onAddSticker(sticker)}
            title={sticker.label}
            className="aspect-square rounded-2xl bg-cream-100 border-2 border-ink/15 text-ink hover:text-pink-500 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker active:translate-y-0 active:shadow-none transition-all flex items-center justify-center p-2.5"
          >
            <StickerArt d={sticker.d} className="w-full h-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
