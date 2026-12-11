import React from "react";
import Icon from "./Icon";

const BORDERS = [
  { id: "none", label: "None", style: "border-0" },
  { id: "pink", label: "Pink", style: "border-8 border-pink-400" },
  { id: "rainbow", label: "Rainbow", style: "border-8 border-pink-200" },
  { id: "hearts", label: "Hearts", style: "border-8 border-pink-300" },
  { id: "sparkle", label: "Sparkle", style: "border-8 border-butter" },
  { id: "vintage", label: "Vintage", style: "border-[28px] border-cream-300" },
  { id: "polaroid", label: "Polaroid", style: "border-[40px] border-white" },
  { id: "doodle", label: "Doodle", style: "border-8 border-dashed border-pink-500" },
];

export default function BorderSelector({ selected, onSelect }) {
  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="frame" size={17} className="text-pink-500" />
        Border Style
      </h3>
      <div className="flex gap-2 flex-wrap">
        {BORDERS.map((b) => (
          <button
            key={b.id}
            onClick={() => onSelect(b.id)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all duration-200 ${
              selected === b.id
                ? "bg-ink text-cream-100 border-2 border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-2 border-ink/15 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export { BORDERS };
