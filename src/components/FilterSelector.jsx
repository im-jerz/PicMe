import React from "react";
import Icon from "./Icon";

const FILTERS = [
  { id: "none", label: "Normal", filter: "none" },
  { id: "warm", label: "Warm", filter: "brightness(1.1) saturate(1.2) hue-rotate(-10deg)" },
  { id: "cool", label: "Cool", filter: "brightness(1.05) saturate(0.85) hue-rotate(10deg)" },
  { id: "vintage", label: "Vintage", filter: "sepia(0.4) brightness(1.1) saturate(0.8)" },
  { id: "bw", label: "B&W", filter: "grayscale(1) contrast(1.1)" },
  { id: "pastel", label: "Pastel", filter: "brightness(1.15) saturate(0.7) hue-rotate(-5deg)" },
  { id: "retro", label: "Retro", filter: "contrast(1.3) saturate(1.4) hue-rotate(-15deg) brightness(1.05)" },
  { id: "soft", label: "Soft", filter: "blur(0.3px) brightness(1.1) saturate(0.9)" },
];

export default function FilterSelector({ selected, onSelect }) {
  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="palette" size={17} className="text-pink-500" />
        Photo Filter
      </h3>
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onSelect(f.id)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all duration-200 ${
              selected === f.id
                ? "bg-ink text-cream-100 border-2 border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-2 border-ink/15 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export { FILTERS };
