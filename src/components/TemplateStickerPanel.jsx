import React from "react";
import Icon from "./Icon";
import { StickerArt, STICKERS } from "./StickerSelector";

/**
 * Sticker tray for the template itself (not the individual photos): pick art,
 * tap the layout to place it, then fine-tune size / rotation / opacity.
 */
export default function TemplateStickerPanel({
  armedSticker,
  onArmSticker,
  stickers,
  onUpdateSticker,
  onRemoveSticker,
}) {
  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="sticker" size={17} className="text-pink-500" />
        Template Stickers
      </h3>
      <div className="grid grid-cols-7 gap-1.5">
        {STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            onClick={() => onArmSticker(sticker)}
            title={sticker.label}
            className={`aspect-square rounded-xl border-2 flex items-center justify-center p-1.5 transition-all ${
              armedSticker?.id === sticker.id
                ? "bg-pink-500 text-white border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-ink/15 hover:text-pink-500 hover:border-pink-400"
            }`}
          >
            <StickerArt d={sticker.d} className="w-full h-full" />
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-500 mt-3 font-bold">
        {armedSticker
          ? `"${armedSticker.label}" is ready — tap the layout to place it.`
          : "Pick a sticker, then tap anywhere on the layout to place it."}
      </p>

      {stickers.length > 0 && (
        <div className="mt-3 space-y-2">
          <h4 className="text-xs font-extrabold text-ink flex items-center gap-1.5">
            <Icon name="layers" size={13} className="text-pink-500" />
            On the template ({stickers.length})
          </h4>
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              className="p-2 bg-cream-100 rounded-2xl border-2 border-ink/10"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <StickerArt
                    d={sticker.d}
                    className="w-4 h-4 text-pink-500 shrink-0"
                  />
                  <span className="text-xs font-extrabold text-ink truncate">
                    {sticker.label}
                  </span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      onUpdateSticker(sticker.id, {
                        opacity: sticker.opacity === 0.95 ? 0.55 : 0.95,
                      })
                    }
                    className="p-1 text-ink-400 hover:text-pink-600 transition"
                    title="Toggle sticker opacity"
                  >
                    <Icon name="sparkles" size={13} />
                  </button>
                  <button
                    onClick={() => onRemoveSticker(sticker.id)}
                    className="p-1 text-ink-400 hover:text-pink-600 transition"
                    title="Remove template sticker"
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <input
                  type="range"
                  min="2"
                  max="18"
                  value={Math.round(sticker.size * 100)}
                  onChange={(e) =>
                    onUpdateSticker(sticker.id, {
                      size: Number(e.target.value) / 100,
                    })
                  }
                  title="Sticker size"
                  className="flex-1 min-w-0 accent-pink-500"
                />
                <input
                  type="range"
                  min="-45"
                  max="45"
                  value={sticker.rotation}
                  onChange={(e) =>
                    onUpdateSticker(sticker.id, {
                      rotation: Number(e.target.value),
                    })
                  }
                  title="Sticker rotation"
                  className="flex-1 min-w-0 accent-pink-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
