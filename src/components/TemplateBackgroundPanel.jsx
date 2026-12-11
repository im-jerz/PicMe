import React, { useRef } from "react";
import Icon from "./Icon";
import { BACKGROUND_FITS } from "./templatePresets";

const labelClass =
  "text-[10px] font-extrabold text-ink-500 uppercase tracking-wide w-10 shrink-0";

function SliderRow({ label, min, max, step = 1, value, onChange, display }) {
  return (
    <div className="flex items-center gap-2 mt-2">
      <span className={labelClass}>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        title={label}
        className="flex-1 min-w-0 accent-pink-500"
      />
      <span className="text-[10px] font-extrabold text-ink-500 w-10 text-right tabular-nums">
        {display}
      </span>
    </div>
  );
}

/**
 * Background image for the whole template: upload once, then control fit,
 * zoom, position, opacity and blur. It is baked into the composed export.
 */
export default function TemplateBackgroundPanel({
  background,
  onUpload,
  onChange,
  onRemove,
  moveMode,
  onToggleMove,
  onReset,
}) {
  const fileRef = useRef(null);
  const hasImage = Boolean(background?.src);

  const pickFile = () => fileRef.current?.click();
  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (file) onUpload(file);
    event.target.value = "";
  };

  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="image" size={17} className="text-pink-500" />
        Background Image
      </h3>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        title="Upload background image"
      />

      {!hasImage ? (
        <button
          onClick={pickFile}
          className="w-full py-7 rounded-2xl border-2 border-dashed border-pink-300 bg-cream-100 flex flex-col items-center justify-center gap-1.5 text-ink hover:border-pink-500 hover:-translate-y-0.5 hover:shadow-sticker transition-all"
          title="Upload a background image"
        >
          <span className="w-9 h-9 rounded-xl bg-white border-2 border-ink flex items-center justify-center text-pink-500">
            <Icon name="plus" size={16} strokeWidth={2.4} />
          </span>
          <span className="text-xs font-extrabold">Upload a background</span>
          <span className="text-[10px] font-bold text-ink-400">
            JPG, PNG or WebP
          </span>
        </button>
      ) : (
        <>
          <div className="flex items-center gap-2.5">
            <img
              src={background.src}
              alt="Template background"
              className="w-14 h-14 rounded-xl object-cover border-2 border-ink/15 shrink-0"
            />
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <button
                onClick={pickFile}
                className="px-3 py-1.5 rounded-xl bg-cream-100 text-ink text-xs font-extrabold border-2 border-ink/15 hover:border-pink-400 transition-all text-left"
              >
                Change image
              </button>
              <button
                onClick={onRemove}
                className="px-3 py-1.5 rounded-xl bg-white text-pink-600 text-xs font-extrabold border-2 border-ink/15 hover:border-pink-400 transition-all text-left"
              >
                Remove
              </button>
            </div>
          </div>

          <h4 className="text-xs font-extrabold text-ink mt-4 mb-2">Fit</h4>
          <div className="flex gap-1.5">
            {BACKGROUND_FITS.map((fit) => (
              <button
                key={fit.id}
                onClick={() => onChange({ fit: fit.id })}
                title={`${fit.label} background`}
                className={`flex-1 px-2 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all ${
                  fit.id === background.fit
                    ? "bg-ink text-cream-100 border-ink -translate-y-0.5 shadow-sticker"
                    : "bg-cream-100 text-ink border-ink/15 hover:border-pink-400"
                }`}
              >
                {fit.label}
              </button>
            ))}
          </div>

          <SliderRow
            label="Zoom"
            min={100}
            max={250}
            value={Math.round((background.zoom || 1) * 100)}
            onChange={(value) => onChange({ zoom: value / 100 })}
            display={`${Math.round((background.zoom || 1) * 100)}%`}
          />
          <SliderRow
            label="X"
            min={0}
            max={100}
            value={Math.round((background.x ?? 0.5) * 100)}
            onChange={(value) => onChange({ x: value / 100 })}
            display={`${Math.round((background.x ?? 0.5) * 100)}%`}
          />
          <SliderRow
            label="Y"
            min={0}
            max={100}
            value={Math.round((background.y ?? 0.5) * 100)}
            onChange={(value) => onChange({ y: value / 100 })}
            display={`${Math.round((background.y ?? 0.5) * 100)}%`}
          />
          <SliderRow
            label="Fade"
            min={0}
            max={100}
            value={Math.round((background.opacity ?? 1) * 100)}
            onChange={(value) => onChange({ opacity: value / 100 })}
            display={`${Math.round((background.opacity ?? 1) * 100)}%`}
          />
          <SliderRow
            label="Blur"
            min={0}
            max={20}
            value={background.blur ?? 0}
            onChange={(value) => onChange({ blur: value })}
            display={`${background.blur ?? 0}px`}
          />

          <div className="flex gap-1.5 mt-3">
            <button
              onClick={onToggleMove}
              title={
                moveMode
                  ? "Stop moving the background"
                  : "Drag the background on the layout"
              }
              className={`flex-1 px-2 py-2 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-1.5 ${
                moveMode
                  ? "bg-pink-500 text-white border-ink -translate-y-0.5 shadow-sticker"
                  : "bg-cream-100 text-ink border-ink/15 hover:border-pink-400"
              }`}
            >
              <Icon name="sliders" size={12} strokeWidth={2.2} />
              {moveMode ? "Moving" : "Move on preview"}
            </button>
            <button
              onClick={onReset}
              title="Reset background position and zoom"
              className="px-3 py-2 rounded-xl bg-white text-ink text-xs font-extrabold border-2 border-ink/15 hover:border-pink-400 transition-all flex items-center gap-1.5"
            >
              <Icon name="refresh" size={12} strokeWidth={2.2} />
              Reset
            </button>
          </div>

          <p className="text-xs text-ink-500 mt-3 font-bold">
            {moveMode
              ? "Drag the background directly on the layout."
              : "Sits behind the frame and photos in the export."}
          </p>
        </>
      )}
    </div>
  );
}
