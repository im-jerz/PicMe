import React, { useRef } from "react";
import Icon from "./Icon";
import BorderSelector, { BORDERS } from "./BorderSelector";
import FilterSelector, { FILTERS } from "./FilterSelector";
import StickerSelector, { StickerArt } from "./StickerSelector";

/** Map a filter id (e.g. "warm") to its CSS filter string. */
export const filterCSSFor = (id) =>
  FILTERS.find((f) => f.id === id)?.filter ?? "none";

/** Draw one sticker (single-path SVG art) onto a canvas context. */
const drawSticker = (ctx, sticker, scaleTo) => {
  const path = new Path2D(sticker.d);
  const scale = (sticker.size * scaleTo) / 24;
  ctx.save();
  ctx.translate(sticker.x * scaleTo, sticker.y * scaleTo);
  ctx.rotate((sticker.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.translate(-12, -12);
  ctx.globalAlpha = sticker.opacity;
  ctx.fillStyle = "#2B1B2E";
  ctx.fill(path);
  ctx.restore();
};

export default function ImageEditor({
  imageSrc,
  filter = "none",
  onFilterChange,
  border = "none",
  onBorderChange,
  stickers = [],
  onAddSticker,
  onRemoveSticker,
  onUpdateSticker,
  onClose,
  onDownload,
  showDownload = true,
  primaryAction,
  header,
  footerNav,
  strip,
  videoUrl = null,
  videoDownloadName = "picme-prep-video.webm",
}) {
  const canvasRef = useRef(null);

  const filterCSS = filterCSSFor(filter);

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Apply filter
      ctx.filter = filterCSS !== "none" ? filterCSS : "none";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = "none";
      ctx.globalAlpha = 1;

      // Draw stickers (scaled from the editor's preview space)
      stickers.forEach((sticker) => drawSticker(ctx, sticker, 1));

      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `picme-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        onDownload?.();
      });
    };
    img.src = imageSrc;
  };

  const borderStyle = BORDERS.find((b) => b.id === border)?.style ?? "";

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-cream-100 rounded-4xl p-6 border-2 border-ink shadow-sticker-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
        {/* header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-2xl font-display font-bold text-ink flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-pink-500 border-2 border-ink text-white shrink-0">
                <Icon name="edit" size={17} strokeWidth={2.1} />
              </span>
              {header?.title ?? "Edit Your Photo"}
            </h2>
            {header?.subtitle && (
              <p className="text-sm text-pink-600 font-extrabold mt-1.5 ml-11">
                {header.subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 shrink-0 rounded-full bg-white text-ink border-2 border-ink shadow-sticker flex items-center justify-center hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <Icon name="close" size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* batch strip */}
        {strip && (
          <div className="flex gap-2.5 mb-5 overflow-x-auto pb-1">
            {strip.items.map((src, i) => (
              <button
                key={i}
                onClick={() => strip.onSelect(i)}
                className={`relative flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all bg-white ${
                  i === strip.activeIndex
                    ? "border-pink-500 -translate-y-0.5 shadow-sticker"
                    : "border-ink/25 opacity-70 hover:opacity-100"
                }`}
                title={`Photo ${i + 1}`}
              >
                <img
                  src={src}
                  alt={`Photo ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0 right-0 text-[10px] font-extrabold text-white bg-ink/70 px-1.5 rounded-tl-lg">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Image Preview */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl border-2 border-ink shadow-sticker bg-white p-2.5">
              <div
                className={`relative w-full aspect-video bg-cream-200 rounded-2xl overflow-hidden ${borderStyle}`}
              >
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={600}
                  className="hidden"
                />
                <img
                  src={imageSrc}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  style={{
                    filter: filterCSS !== "none" ? filterCSS : undefined,
                  }}
                />

                {/* Sticker overlays */}
                {stickers.map((sticker) => (
                  <div
                    key={sticker.id}
                    className="absolute cursor-move select-none text-ink"
                    style={{
                      left: sticker.x - sticker.size / 2,
                      top: sticker.y - sticker.size / 2,
                      width: sticker.size,
                      height: sticker.size,
                      transform: `rotate(${sticker.rotation}deg)`,
                      opacity: sticker.opacity,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSticker?.(sticker.id, {
                        opacity: sticker.opacity === 0.9 ? 0.5 : 0.9,
                      });
                    }}
                  >
                    <StickerArt d={sticker.d} className="w-full h-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* action buttons */}
            <div className="mt-4 flex flex-wrap gap-3 justify-center">
              {showDownload && (
                <button
                  onClick={downloadImage}
                  className="px-6 py-3 bg-white text-ink font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center gap-2"
                >
                  <Icon name="download" size={17} />
                  Download PNG
                </button>
              )}
              {videoUrl && (
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = videoUrl;
                    a.download = videoDownloadName;
                    a.click();
                  }}
                  className="px-6 py-3 bg-butter text-ink font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center gap-2"
                >
                  <Icon name="film" size={17} />
                  Download Prep Video
                </button>
              )}
              {primaryAction && (
                <button
                  onClick={primaryAction.onClick}
                  className="px-6 py-3 bg-pink-500 text-white font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center gap-2"
                >
                  {primaryAction.label}
                </button>
              )}
            </div>

            {/* batch navigation */}
            {footerNav && (
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={footerNav.onPrev}
                  disabled={footerNav.index === 0}
                  className="px-4 py-2.5 rounded-2xl text-xs font-extrabold text-ink bg-white border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  <Icon name="arrowLeft" size={14} strokeWidth={2.4} />
                  Prev pic
                </button>
                <span className="text-xs font-extrabold text-ink-500">
                  Photo {footerNav.index + 1} of {footerNav.total}
                </span>
                <button
                  onClick={footerNav.onNext}
                  disabled={footerNav.index === footerNav.total - 1}
                  className="px-4 py-2.5 rounded-2xl text-xs font-extrabold text-ink bg-white border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  Next pic
                  <Icon name="arrowRight" size={14} strokeWidth={2.4} />
                </button>
              </div>
            )}
          </div>

          {/* Controls Sidebar */}
          <div className="space-y-4">
            <FilterSelector selected={filter} onSelect={onFilterChange} />
            <BorderSelector selected={border} onSelect={onBorderChange} />
            <StickerSelector onAddSticker={onAddSticker} />

            {/* Stickers list */}
            {stickers.length > 0 && (
              <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
                <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
                  <Icon name="layers" size={17} className="text-pink-500" />
                  Your Stickers
                </h3>
                <div className="space-y-2">
                  {stickers.map((sticker) => (
                    <div
                      key={sticker.id}
                      className="flex items-center justify-between p-2 bg-cream-100 rounded-2xl border-2 border-ink/10"
                    >
                      <span className="flex items-center gap-2.5">
                        <StickerArt
                          d={sticker.d}
                          className="w-5 h-5 text-pink-500"
                        />
                        <span className="text-xs font-extrabold text-ink">
                          {sticker.label}
                        </span>
                      </span>
                      <button
                        onClick={() => onRemoveSticker?.(sticker.id)}
                        className="text-ink-400 hover:text-pink-600 p-1 transition"
                        title="Remove sticker"
                      >
                        <Icon name="close" size={13} strokeWidth={2.4} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-butter/60 rounded-3xl p-4 border-2 border-ink text-center">
              <p className="text-sm text-ink font-extrabold">
                Make it yours, then save the whole round.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
