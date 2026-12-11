import React from "react";
import Icon from "./Icon";
import { PAPERS, TEMPLATE_FRAMES } from "./templatePresets";

/**
 * Template styling: the frame around the whole layout, the paper colour and
 * the caption line. Everything here is baked into the composed export.
 */
export default function TemplateStylePanel({
  frameId,
  onFrameChange,
  paperId,
  onPaperChange,
  caption,
  onCaptionChange,
  showCaption,
  onToggleCaption,
}) {
  return (
    <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
      <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
        <Icon name="frame" size={17} className="text-pink-500" />
        Template Frame
      </h3>
      <div className="flex gap-2 flex-wrap">
        {TEMPLATE_FRAMES.map((f) => (
          <button
            key={f.id}
            onClick={() => onFrameChange(f.id)}
            title={`${f.label} frame`}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 ${
              f.id === frameId
                ? "bg-ink text-cream-100 border-2 border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-2 border-ink/15 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-[3px] border-2 border-current"
              style={{
                background: f.matColor,
                padding: f.mat > 0 ? "2px" : "0",
              }}
            />
            {f.label}
          </button>
        ))}
      </div>

      <h4 className="text-xs font-extrabold text-ink mt-4 mb-2">Paper</h4>
      <div className="flex gap-2 flex-wrap">
        {PAPERS.map((p) => (
          <button
            key={p.id}
            onClick={() => onPaperChange(p.id)}
            title={`${p.label} paper`}
            className={`w-8 h-8 rounded-xl border-2 transition-all ${
              p.id === paperId
                ? "border-pink-500 -translate-y-0.5 shadow-sticker"
                : "border-ink/25 hover:border-pink-400"
            }`}
            style={{ background: p.color }}
          />
        ))}
      </div>

      <h4 className="text-xs font-extrabold text-ink mt-4 mb-2">Caption</h4>
      <div className="flex gap-2">
        <input
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="Add a caption…"
          title="Template caption"
          className="flex-1 min-w-0 px-3 py-2 rounded-2xl bg-cream-100 text-ink text-xs font-bold border-2 border-ink/15 focus:outline-none focus:border-pink-500"
        />
        <button
          onClick={onToggleCaption}
          title={showCaption ? "Hide caption" : "Show caption"}
          className={`w-9 h-9 shrink-0 rounded-2xl border-2 border-ink flex items-center justify-center transition-all ${
            showCaption ? "bg-pink-500 text-white" : "bg-white text-ink"
          }`}
        >
          <Icon
            name={showCaption ? "check" : "close"}
            size={14}
            strokeWidth={2.4}
          />
        </button>
      </div>
    </div>
  );
}
