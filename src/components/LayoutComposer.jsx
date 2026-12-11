import React, { useState, useEffect, useRef } from "react";
import Icon from "./Icon";
import { filterCSSFor } from "./ImageEditor";
import { StickerArt } from "./StickerSelector";
import TemplateStylePanel from "./TemplateStylePanel";
import TemplateStickerPanel from "./TemplateStickerPanel";
import TemplateBackgroundPanel from "./TemplateBackgroundPanel";
import {
  LAYOUTS,
  TEMPLATE_FRAMES,
  PAPERS,
  autoFill,
  bgRect,
  cellRect,
  composedGeometry,
  defaultLayoutFor,
  DEFAULT_BACKGROUND,
  drawStickerArt,
  frameFor,
  FOOTER,
  FOOTER_HIDDEN,
  GAP,
  gridSize,
  INK,
  layoutFor,
  loadImage,
  PADDING,
  paperFor,
  renderBackgroundLayer,
  roundRect,
  spansFor,
  STICKER_SPACE_H,
  STICKER_SPACE_W,
} from "./templatePresets";

const pickVideoMime = () => {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported?.(type)) ?? "";
};

const makeTemplateSticker = (sticker, x, y) => ({
  id: `ts-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  d: sticker.d,
  label: sticker.label,
  x,
  y,
  size: 0.075,
  rotation: Math.round((Math.random() - 0.5) * 30),
  opacity: 0.95,
});

const defaultCaption = () => `PicMe · ${new Date().toLocaleDateString()}`;

const clamp01 = (n) => Math.min(0.97, Math.max(0.03, n));
const clampBg = (n) => Math.min(0.98, Math.max(0.02, n));

/** Read an uploaded image, downscale it and return a data URL (max 1600px). */
const downscaleImage = async (file, maxDim = 1600) => {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(
      1,
      maxDim / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(img, 0, 0, w, h);
    const lossless = /png|webp|gif|svg/.test(file.type);
    return canvas.toDataURL(lossless ? "image/png" : "image/jpeg", 0.92);
  } finally {
    URL.revokeObjectURL(url);
  }
};

export default function LayoutComposer({ photos, onBack, onSkip, onSave }) {
  const [layoutId, setLayoutId] = useState(() =>
    defaultLayoutFor(photos.length)
  );
  const [assignments, setAssignments] = useState(() =>
    autoFill(defaultLayoutFor(photos.length), photos)
  );
  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);

  /* --- template design --- */
  const [frameId, setFrameId] = useState("clean");
  const [paperId, setPaperId] = useState("cream");
  const [caption, setCaption] = useState(defaultCaption);
  const [showCaption, setShowCaption] = useState(true);
  const [templateStickers, setTemplateStickers] = useState([]);
  const [armedSticker, setArmedSticker] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const dragRef = useRef(null);

  /* --- background image --- */
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  const [bgMove, setBgMove] = useState(false);
  const [draggingBg, setDraggingBg] = useState(false);
  const bgDragRef = useRef(null);

  const layout = layoutFor(layoutId);
  const frame = frameFor(frameId);
  const paper = paperFor(paperId);
  const captionText = showCaption && caption.trim() ? caption.trim() : "";
  const footerH = captionText ? FOOTER : FOOTER_HIDDEN;
  const spans = spansFor(layout);
  const {
    width: composedW,
    height: composedH,
    gridW,
    gridH,
    ox,
    oy,
  } = composedGeometry(layout, frame, footerH);
  const captionColor = frame.dark || paper.color === INK ? "#FFF7EA" : "#FF3D84";
  // Preview is rendered at these max widths; canvas blur is scaled to match.
  const previewMaxPx =
    layout.cols === 1 ? 360 : layout.cols === 2 ? 560 : 760;
  const bgBlurPx =
    background.blur > 0 ? background.blur * (composedW / previewMaxPx) : 0;
  const bgPreview = bgRect(background, composedW, composedH);

  const photoById = (id) => photos.find((p) => p.id === id) ?? null;
  const filledCount = assignments.filter(Boolean).length;

  const changeLayout = (id) => {
    setLayoutId(id);
    setAssignments(autoFill(id, photos));
    setSelectedId(null);
  };

  /* Tap a photo to pick it up, tap it again to put it down. */
  const togglePhoto = (id) =>
    setSelectedId((prev) => (prev === id ? null : id));

  /* Tap a slot: drop the picked photo (swapping if occupied), otherwise pick
     up whatever is already there. */
  const handleSlotClick = (index) => {
    const current = assignments[index];
    if (selectedId) {
      setAssignments((prev) => {
        const next = [...prev];
        const from = next.indexOf(selectedId);
        if (from !== -1) next[from] = current ?? null;
        next[index] = selectedId;
        return next;
      });
      setSelectedId(null);
    } else if (current) {
      setSelectedId(current);
    }
  };

  const clearSlot = (index) => {
    setAssignments((prev) => prev.map((a, i) => (i === index ? null : a)));
    setSelectedId(null);
  };

  /* --- template stickers --- */

  const armSticker = (sticker) => {
    setBgMove(false);
    setArmedSticker((prev) => (prev?.id === sticker.id ? null : sticker));
  };

  const updateTemplateSticker = (id, updates) =>
    setTemplateStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );

  const removeTemplateSticker = (id) =>
    setTemplateStickers((prev) => prev.filter((s) => s.id !== id));

  const placeTemplateSticker = (x, y) => {
    if (!armedSticker) return;
    setTemplateStickers((prev) => [
      ...prev,
      makeTemplateSticker(armedSticker, x, y),
    ]);
  };

  /* Drag a template sticker around the layout (mouse + touch). */
  const startTemplateDrag = (event, sticker) => {
    event.stopPropagation();
    event.preventDefault();
    const paperEl = event.currentTarget.closest("[data-template-paper]");
    if (!paperEl) return;
    const rect = paperEl.getBoundingClientRect();
    dragRef.current = {
      id: sticker.id,
      rect,
      offsetX: sticker.x - (event.clientX - rect.left) / rect.width,
      offsetY: sticker.y - (event.clientY - rect.top) / rect.height,
    };
    setDraggingId(sticker.id);
  };

  const dragTemplateSticker = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    updateTemplateSticker(drag.id, {
      x: clamp01((event.clientX - drag.rect.left) / drag.rect.width + drag.offsetX),
      y: clamp01(
        (event.clientY - drag.rect.top) / drag.rect.height + drag.offsetY
      ),
    });
  };

  /* Keep dragging even when the pointer leaves the layout box. */
  useEffect(() => {
    if (!draggingId) return;
    const stop = () => {
      dragRef.current = null;
      setDraggingId(null);
    };
    window.addEventListener("mousemove", dragTemplateSticker);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", dragTemplateSticker, { passive: false });
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mousemove", dragTemplateSticker);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", dragTemplateSticker);
      window.removeEventListener("touchend", stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draggingId]);

  /* --- background image --- */

  const handleBackgroundUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      return;
    }
    try {
      const src = await downscaleImage(file);
      const img = await loadImage(src);
      setBackground({
        ...DEFAULT_BACKGROUND,
        src,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    } catch (e) {
      console.error("Background upload failed:", e);
      window.alert("Could not load that image.");
    }
  };

  const beginBgDrag = (clientX, clientY, paperEl) => {
    if (!background.src) return;
    const rect = paperEl.getBoundingClientRect();
    bgDragRef.current = {
      rect,
      startX: clientX,
      startY: clientY,
      originX: background.x,
      originY: background.y,
    };
    setDraggingBg(true);
  };

  const startBgDrag = (event) => {
    if (!bgMove) return;
    if (
      event.target.closest?.("[data-slot]") ||
      event.target.closest?.("[data-template-sticker]")
    ) {
      return;
    }
    event.preventDefault();
    beginBgDrag(event.clientX, event.clientY, event.currentTarget);
  };

  const startBgDragTouch = (event) => {
    if (!bgMove) return;
    if (
      event.target.closest?.("[data-slot]") ||
      event.target.closest?.("[data-template-sticker]")
    ) {
      return;
    }
    const touch = event.touches?.[0];
    if (!touch) return;
    beginBgDrag(touch.clientX, touch.clientY, event.currentTarget);
  };

  const moveBg = (event) => {
    const drag = bgDragRef.current;
    if (!drag) return;
    const point = event.touches?.[0] ?? event;
    const dx = (point.clientX - drag.startX) / drag.rect.width;
    const dy = (point.clientY - drag.startY) / drag.rect.height;
    setBackground((prev) => ({
      ...prev,
      x: clampBg(drag.originX + dx),
      y: clampBg(drag.originY + dy),
    }));
  };

  useEffect(() => {
    if (!draggingBg) return;
    const stop = () => {
      bgDragRef.current = null;
      setDraggingBg(false);
    };
    window.addEventListener("mousemove", moveBg);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", moveBg, { passive: false });
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mousemove", moveBg);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", moveBg);
      window.removeEventListener("touchend", stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draggingBg]);

  /* Tap the paper (not a slot) to drop the armed sticker there. */
  const handlePaperClick = (event) => {
    if (dragRef.current || bgDragRef.current || bgMove) return;
    if (!armedSticker) return;
    const rect = event.currentTarget.getBoundingClientRect();
    placeTemplateSticker(
      clamp01((event.clientX - rect.left) / rect.width),
      clamp01((event.clientY - rect.top) / rect.height)
    );
  };

  /* ---------------- compose the layout onto a canvas ---------------- */

  const composeCanvas = async () => {
    const { width, height } = composedGeometry(layout, frame, footerH);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // paper background
    ctx.fillStyle = paper.color;
    ctx.fillRect(0, 0, width, height);

    // uploaded background image (behind the frame + photos)
    if (background.src) {
      try {
        const bgImg = await loadImage(background.src);
        const layer = renderBackgroundLayer(
          bgImg,
          width,
          height,
          background,
          bgBlurPx
        );
        ctx.drawImage(layer, 0, 0);
      } catch (e) {
        /* broken image — keep the paper background */
      }
    }

    // frame mat around the grid
    if (frame.mat > 0) {
      ctx.save();
      ctx.fillStyle = frame.matColor;
      roundRect(
        ctx,
        PADDING,
        PADDING,
        frame.mat * 2 + gridW,
        frame.mat * 2 + gridH,
        frame.radius
      );
      ctx.fill();
      if (frame.dots) {
        ctx.fillStyle = paper.color;
        for (let dx = 0; dx < frame.mat * 2 + gridW; dx += 44) {
          for (let dy = 0; dy < frame.mat * 2 + gridH; dy += 44) {
            const insideX = dx > frame.mat - 12 && dx < frame.mat + gridW + 12;
            const insideY = dy > frame.mat - 12 && dy < frame.mat + gridH + 12;
            if (insideX && insideY) continue;
            ctx.beginPath();
            ctx.arc(PADDING + dx + 22, PADDING + dy + 22, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // re-cut the photo area back to paper
      ctx.fillStyle = paper.color;
      ctx.fillRect(ox, oy, gridW, gridH);
      ctx.restore();
    }

    // washi tape strips on the corners
    if (frame.tape) {
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = "#FFC2D6";
      const strip = (cx, cy, angle) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.fillRect(-95, -22, 190, 44);
        ctx.restore();
      };
      strip(ox + 40, oy - frame.mat - 6, -0.42);
      strip(ox + gridW - 40, oy - frame.mat - 6, 0.42);
      ctx.restore();
    }

    // cells
    for (let i = 0; i < assignments.length; i++) {
      const { x, y, w, h } = cellRect(layout, i, ox, oy);

      const photo = photoById(assignments[i]);
      if (!photo) {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, x, y, w, h, frame.radius);
        ctx.fill();
        ctx.strokeStyle = "#FFC2D6";
        ctx.setLineDash([14, 12]);
        ctx.lineWidth = 4;
        roundRect(ctx, x + 16, y + 16, w - 32, h - 32, frame.radius);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#FF99BC";
        ctx.font = "bold 44px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("empty", x + w / 2, y + h / 2);
        continue;
      }

      const img = await loadImage(photo.src);
      const css = filterCSSFor(photo.filter);

      ctx.save();
      roundRect(ctx, x, y, w, h, frame.radius);
      ctx.clip();

      // cover-fit the photo into the cell
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      if (css !== "none") ctx.filter = css;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.filter = "none";

      // per-photo stickers (mapped from the editor's 800×600 preview space)
      photo.stickers.forEach((sticker) => {
        drawStickerArt(
          ctx,
          sticker,
          x + (sticker.x / STICKER_SPACE_W) * w,
          y + (sticker.y / STICKER_SPACE_H) * h,
          sticker.size * (w / STICKER_SPACE_W)
        );
      });

      ctx.restore();
    }

    // caption
    if (captionText) {
      ctx.fillStyle = captionColor;
      ctx.font = "bold 30px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(captionText, width / 2, height - footerH / 2);
    }

    // template stickers (stored as fractions of the composed canvas)
    templateStickers.forEach((sticker) => {
      drawStickerArt(ctx, sticker, sticker.x * width, sticker.y * height, sticker.size * width);
    });

    return canvas;
  };

  const composeLayoutVideo = async () => {
    const { width, height } = composedGeometry(layout, frame, footerH);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // background image rendered once, then painted into every frame
    let bgLayer = null;
    if (background.src) {
      try {
        const bgImg = await loadImage(background.src);
        bgLayer = renderBackgroundLayer(
          bgImg,
          width,
          height,
          background,
          bgBlurPx
        );
      } catch (e) {
        bgLayer = null;
      }
    }

    const slotSources = await Promise.all(
      assignments.map(async (photoId) => {
        const photo = photoById(photoId);
        if (!photo) return { photo: null, video: null, image: null };
        let image = null;
        try {
          image = await loadImage(photo.src);
        } catch (e) {
          image = null;
        }
        if (!photo.videoUrl) return { photo, video: null, image };
        const video = document.createElement("video");
        video.src = photo.videoUrl;
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        await new Promise((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          video.onloadedmetadata = done;
          video.onloadeddata = done;
          video.onerror = done;
          setTimeout(done, 2500);
        });
        try {
          video.currentTime = 0;
        } catch (e) {
          /* ignore */
        }
        try {
          await video.play();
        } catch (e) {
          /* autoplay may fail; still draw image/frozen frame */
        }
        return { photo, video, image };
      })
    );

    const durationMs = Math.max(
      1500,
      ...assignments.map((photoId) => photoById(photoId)?.videoDurationMs || 0)
    );

    const drawFrame = () => {
      ctx.fillStyle = paper.color;
      ctx.fillRect(0, 0, width, height);

      if (bgLayer) ctx.drawImage(bgLayer, 0, 0);

      if (frame.mat > 0) {
        ctx.save();
        ctx.fillStyle = frame.matColor;
        roundRect(ctx, PADDING, PADDING, frame.mat * 2 + gridW, frame.mat * 2 + gridH, frame.radius);
        ctx.fill();
        if (frame.dots) {
          ctx.fillStyle = paper.color;
          for (let dx = 0; dx < frame.mat * 2 + gridW; dx += 44) {
            for (let dy = 0; dy < frame.mat * 2 + gridH; dy += 44) {
              const insideX = dx > frame.mat - 12 && dx < frame.mat + gridW + 12;
              const insideY = dy > frame.mat - 12 && dy < frame.mat + gridH + 12;
              if (insideX && insideY) continue;
              ctx.beginPath();
              ctx.arc(PADDING + dx + 22, PADDING + dy + 22, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.fillStyle = paper.color;
        ctx.fillRect(ox, oy, gridW, gridH);
        ctx.restore();
      }

      if (frame.tape) {
        ctx.save();
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = "#FFC2D6";
        const strip = (cx, cy, angle) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.fillRect(-95, -22, 190, 44);
          ctx.restore();
        };
        strip(ox + 40, oy - frame.mat - 6, -0.42);
        strip(ox + gridW - 40, oy - frame.mat - 6, 0.42);
        ctx.restore();
      }

      for (let i = 0; i < assignments.length; i++) {
        const { x, y, w, h } = cellRect(layout, i, ox, oy);
        const slot = slotSources[i];
        const photo = slot?.photo ?? photoById(assignments[i]);
        if (!photo) {
          ctx.save();
          ctx.fillStyle = "#ffffff";
          roundRect(ctx, x, y, w, h, frame.radius);
          ctx.fill();
          ctx.strokeStyle = "#FFC2D6";
          ctx.setLineDash([14, 12]);
          ctx.lineWidth = 4;
          roundRect(ctx, x + 16, y + 16, w - 32, h - 32, frame.radius);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = "#FF99BC";
          ctx.font = "bold 44px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("empty", x + w / 2, y + h / 2);
          continue;
        }

        const source =
          slot?.video && slot.video.readyState >= 2 ? slot.video : slot?.image;
        ctx.save();
        roundRect(ctx, x, y, w, h, frame.radius);
        ctx.clip();
        if (source) {
          const sw = source.videoWidth || source.naturalWidth || source.width || w;
          const sh = source.videoHeight || source.naturalHeight || source.height || h;
          const scale = Math.max(w / sw, h / sh);
          const dw = sw * scale;
          const dh = sh * scale;
          const css = filterCSSFor(photo.filter);
          if (css !== "none") ctx.filter = css;
          ctx.drawImage(source, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
          ctx.filter = "none";
        } else {
          ctx.fillStyle = "#f5e9ef";
          ctx.fillRect(x, y, w, h);
        }

        photo.stickers.forEach((sticker) => {
          drawStickerArt(
            ctx,
            sticker,
            x + (sticker.x / STICKER_SPACE_W) * w,
            y + (sticker.y / STICKER_SPACE_H) * h,
            sticker.size * (w / STICKER_SPACE_W)
          );
        });
        ctx.restore();
      }

      if (captionText) {
        ctx.fillStyle = captionColor;
        ctx.font = "bold 30px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(captionText, width / 2, height - footerH / 2);
      }

      templateStickers.forEach((sticker) => {
        drawStickerArt(ctx, sticker, sticker.x * width, sticker.y * height, sticker.size * width);
      });
    };

    const stream = canvas.captureStream(30);
    const mime = pickVideoMime();
    let recorder;
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (e) {
      recorder = new MediaRecorder(stream);
    }
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    return await new Promise((resolve, reject) => {
      recorder.onerror = (e) => reject(e.error || e);
      recorder.onstop = () => {
        slotSources.forEach((s) => {
          if (s?.video) {
            try {
              s.video.pause();
            } catch (err) {
              /* ignore */
            }
            s.video.src = "";
            s.video.load?.();
          }
        });
        const blob = new Blob(chunks, { type: recorder.mimeType || mime || "video/webm" });
        resolve({ blob, mime: recorder.mimeType || mime || "video/webm", durationMs });
      };
      recorder.start(250);
      const start = performance.now();
      const tick = () => {
        drawFrame();
        if (performance.now() - start < durationMs) {
          requestAnimationFrame(tick);
        } else {
          drawFrame();
          setTimeout(() => {
            try {
              if (recorder.state !== "inactive") recorder.stop();
            } catch (e) {
              reject(e);
            }
          }, 120);
        }
      };
      tick();
    });
  };

  const handleDownloadVideo = async () => {
    if (typeof MediaRecorder === "undefined") {
      window.alert("Video export is not supported in this browser.");
      return;
    }
    const hasVideo = assignments.some((id) => photoById(id)?.videoUrl);
    if (!hasVideo) {
      window.alert("No prep videos found for the selected shots.");
      return;
    }
    setSavingVideo(true);
    try {
      const result = await composeLayoutVideo();
      if (!result?.blob) throw new Error("No video produced");
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `picme-layout-${Date.now()}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (e) {
      console.error("Video export failed:", e);
      window.alert("Video export failed. (Photo export still works.)");
    } finally {
      setSavingVideo(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const canvas = await composeCanvas();
      const dataURL = canvas.toDataURL("image/png");
      // download the composed layout as one file
      const a = document.createElement("a");
      a.href = dataURL;
      a.download = `picme-layout-${Date.now()}.png`;
      a.click();
      onSave(dataURL, {
        layoutId,
        frameId,
        paperId,
        caption: captionText,
        stickers: templateStickers,
        background,
      });
    } finally {
      setSaving(false);
    }
  };

  /* Preview geometry, as percentages of the composed canvas. The footer lives
     under the grid, so the bottom inset includes bottom mat + footer + padding
     — otherwise the cells would stretch and stop being square. */
  const padX = (PADDING / composedW) * 100;
  const padY = (PADDING / composedH) * 100;
  const matX = (frame.mat / composedW) * 100;
  const matY = (frame.mat / composedH) * 100;
  const gridTopY = ((PADDING + frame.mat) / composedH) * 100;
  const gridBottomInset = ((PADDING + frame.mat + footerH) / composedH) * 100;
  const gridSideX = ((PADDING + frame.mat) / composedW) * 100;
  const gapX = (GAP / composedW) * 100;
  const gapY = (GAP / composedH) * 100;
  const captionBottomY = ((footerH - 20) / composedH) * 100;
  // Keep the preview readable: 1-col strips were too small at 260px.
  const previewMax = `${previewMaxPx}px`;

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-cream-100 rounded-4xl p-6 border-2 border-ink shadow-sticker-lg max-w-5xl w-full max-h-[90vh] overflow-auto">
        {/* header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-2xl font-display font-bold text-ink flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-pink-500 border-2 border-ink text-white shrink-0">
                <Icon name="film" size={17} strokeWidth={2.1} />
              </span>
              Design Your Layout
            </h2>
            <p className="text-sm text-pink-600 font-extrabold mt-1.5 ml-11">
              Pick a template, change its frame, add a background image, drop
              pics in the slots and stick art on top — it all downloads as one
              image.
            </p>
          </div>
          <button
            onClick={onBack}
            className="w-10 h-10 shrink-0 rounded-full bg-white text-ink border-2 border-ink shadow-sticker flex items-center justify-center hover:-translate-y-0.5 active:translate-y-0 transition-all"
            title="Close composer"
          >
            <Icon name="close" size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* layout picker */}
        <div className="flex gap-2 flex-wrap mb-5">
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              onClick={() => changeLayout(l.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${
                l.id === layoutId
                  ? "bg-ink text-cream-100 border-2 border-ink -translate-y-0.5 shadow-sticker"
                  : "bg-white text-ink border-2 border-ink/20 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
              }`}
              title={`${l.label} template`}
            >
              <span
                className="grid gap-0.5"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(l.cols, 3)}, 7px)`,
                }}
              >
                {Array.from({ length: l.slots }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-[2px] bg-current"
                  />
                ))}
              </span>
              {l.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* composed preview */}
          <div className="lg:col-span-2">
            <div
              data-template-paper=""
              onMouseMove={draggingId ? dragTemplateSticker : undefined}
              onMouseDown={bgMove ? startBgDrag : undefined}
              onTouchStart={bgMove ? startBgDragTouch : undefined}
              onClick={handlePaperClick}
              className={`relative mx-auto select-none ${
                draggingBg || draggingId
                  ? "cursor-grabbing"
                  : bgMove && background.src
                  ? "cursor-move"
                  : armedSticker
                  ? "cursor-copy"
                  : ""
              }`}
              style={{
                aspectRatio: `${composedW} / ${composedH}`,
                width: "100%",
                maxWidth: previewMax,
                background: paper.color,
                borderRadius: "18px",
                overflow: "hidden",
                touchAction: bgMove ? "none" : undefined,
              }}
              title="Template background"
            >
              {/* uploaded background image */}
              {bgPreview && (
                <img
                  src={background.src}
                  alt=""
                  draggable={false}
                  className="absolute select-none pointer-events-none"
                  style={{
                    left: `${(bgPreview.x / composedW) * 100}%`,
                    top: `${(bgPreview.y / composedH) * 100}%`,
                    width: `${(bgPreview.w / composedW) * 100}%`,
                    height: `${(bgPreview.h / composedH) * 100}%`,
                    opacity: background.opacity,
                    filter:
                      background.blur > 0
                        ? `blur(${background.blur}px)`
                        : undefined,
                  }}
                />
              )}

              {/* frame mat */}
              {frame.mat > 0 && (
                <div
                  className="absolute"
                  style={{
                    top: `${padY}%`,
                    bottom: `${100 - ((composedH - PADDING) / composedH) * 100}%`,
                    left: `${padX}%`,
                    right: `${padX}%`,
                    background: frame.matColor,
                    borderRadius: `${frame.radius}px`,
                  }}
                >
                  {frame.dots && (
                    <div
                      className="absolute"
                      style={{
                        inset: `${matY}% ${matX}%`,
                        background: paper.color,
                        borderRadius: "4px",
                      }}
                    />
                  )}
                </div>
              )}

              {/* slots */}
              <div
                className="absolute grid"
                style={{
                  top: `${gridTopY}%`,
                  bottom: `${gridBottomInset}%`,
                  left: `${gridSideX}%`,
                  right: `${gridSideX}%`,
                  gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
                  columnGap: `${gapX}%`,
                  rowGap: `${gapY}%`,
                }}
              >
                {assignments.map((photoId, index) => {
                  const photo = photoById(photoId);
                  const css = photo ? filterCSSFor(photo.filter) : "none";
                  const span = spans[index];
                  return (
                    <div
                      key={index}
                      data-slot={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSlotClick(index);
                      }}
                      className={`relative overflow-hidden transition-all ${
                        photo
                          ? "bg-cream-200 border-2 border-ink"
                          : "bg-white border-2 border-dashed border-pink-300 flex items-center justify-center"
                      } ${selectedId ? "hover:border-pink-500" : ""}`}
                      style={{
                        gridColumn: `${span.col} / span ${span.colSpan ?? 1}`,
                        gridRow: `${span.row} / span ${span.rowSpan ?? 1}`,
                        borderRadius: `${Math.max(4, frame.radius - 4)}px`,
                      }}
                      title={
                        photo ? `Slot ${index + 1}` : `Empty slot ${index + 1}`
                      }
                    >
                      {photo ? (
                        <>
                          <img
                            src={photo.src}
                            alt={`Slot ${index + 1}`}
                            style={{ filter: css !== "none" ? css : undefined }}
                            className="w-full h-full object-cover"
                          />
                          {photo.stickers.map((sticker) => (
                            <span
                              key={sticker.id}
                              className="absolute select-none pointer-events-none text-ink"
                              style={{
                                left: `${(sticker.x / STICKER_SPACE_W) * 100}%`,
                                top: `${(sticker.y / STICKER_SPACE_H) * 100}%`,
                                width: `${(sticker.size / STICKER_SPACE_W) * 100}%`,
                                height: `${(sticker.size / STICKER_SPACE_W) * 100}%`,
                                transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                                opacity: sticker.opacity,
                              }}
                            >
                              <StickerArt d={sticker.d} className="w-full h-full" />
                            </span>
                          ))}
                          <span className="absolute top-1.5 left-1.5 text-[10px] font-extrabold text-white bg-ink/70 px-1.5 rounded">
                            {index + 1}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              clearSlot(index);
                            }}
                            className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white text-ink border border-ink text-[10px] font-bold flex items-center justify-center hover:scale-110 transition"
                            title="Remove from slot"
                          >
                            <Icon name="close" size={10} strokeWidth={2.6} />
                          </button>
                        </>
                      ) : (
                        <Icon name="camera" size={22} className="text-pink-300" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* template stickers (fractions of the composed canvas) */}
              {templateStickers.map((sticker) => (
                <span
                  key={sticker.id}
                  data-template-sticker={sticker.id}
                  title={`${sticker.label} on template — drag to move`}
                  onMouseDown={(event) => startTemplateDrag(event, sticker)}
                  onClick={(event) => event.stopPropagation()}
                  className={`absolute select-none text-ink ${
                    draggingId === sticker.id ? "cursor-grabbing" : "cursor-grab"
                  }`}
                  style={{
                    left: `${sticker.x * 100}%`,
                    top: `${sticker.y * 100}%`,
                    width: `${sticker.size * 100}%`,
                    aspectRatio: "1 / 1",
                    transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                    opacity: sticker.opacity,
                    touchAction: "none",
                  }}
                >
                  <StickerArt d={sticker.d} className="w-full h-full" />
                </span>
              ))}

              {/* washi tape deco */}
              {frame.tape && (
                <>
                  <span
                    className="absolute block bg-pink-200/80"
                    style={{
                      left: "0%",
                      top: `${padY}%`,
                      width: "12%",
                      height: "4%",
                      transform: "rotate(-8deg)",
                    }}
                  />
                  <span
                    className="absolute block bg-pink-200/80"
                    style={{
                      right: "0%",
                      top: `${padY}%`,
                      width: "12%",
                      height: "4%",
                      transform: "rotate(7deg)",
                    }}
                  />
                </>
              )}

              {/* caption */}
              {captionText && (
                <span
                  className="absolute left-0 right-0 text-center font-extrabold"
                  style={{
                    bottom: `${captionBottomY}%`,
                    fontSize: "clamp(9px, 1.4vw, 13px)",
                    color: captionColor,
                  }}
                >
                  {captionText}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => {
                  setAssignments(autoFill(layoutId, photos));
                  setSelectedId(null);
                }}
                className="px-4 py-2.5 rounded-2xl bg-white text-ink text-xs font-extrabold border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-1.5"
              >
                <Icon name="refresh" size={14} />
                Auto-fill in order
              </button>
              <button
                onClick={() => {
                  setAssignments(new Array(layout.slots).fill(null));
                  setSelectedId(null);
                }}
                className="px-4 py-2.5 rounded-2xl bg-white text-ink text-xs font-extrabold border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-1.5"
              >
                <Icon name="trash" size={14} />
                Clear all
              </button>
              <span className="px-3.5 py-2.5 rounded-2xl bg-pink-100 text-pink-700 text-xs font-extrabold border-2 border-ink">
                {filledCount}/{layout.slots} slots filled
              </span>
            </div>
          </div>

          {/* side panels */}
          <div className="space-y-4">
            {/* photo tray */}
            <div className="bg-white rounded-3xl p-4 border-2 border-ink shadow-sticker">
              <h3 className="text-sm font-extrabold text-ink mb-3 flex items-center gap-2">
                <Icon name="gallery" size={17} className="text-pink-500" />
                Your Pics
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto pr-0.5">
                {photos.map((photo, i) => {
                  const used = assignments.includes(photo.id);
                  const isSelected = selectedId === photo.id;
                  return (
                    <button
                      key={photo.id}
                      onClick={() => togglePhoto(photo.id)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        isSelected
                          ? "border-pink-500 -translate-y-0.5 shadow-sticker"
                          : used
                          ? "border-ink/20 opacity-60"
                          : "border-ink/20 hover:border-pink-400"
                      }`}
                      title={`Pic ${i + 1}${used ? " (used)" : ""}`}
                    >
                      <img
                        src={photo.src}
                        alt={`Pic ${i + 1}`}
                        style={{
                          filter:
                            filterCSSFor(photo.filter) !== "none"
                              ? filterCSSFor(photo.filter)
                              : undefined,
                        }}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 right-0 text-[10px] font-extrabold text-white bg-ink/70 px-1 rounded-tl">
                        {i + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-ink-500 mt-3.5 font-bold">
                {selectedId
                  ? "Now tap a slot to drop it there."
                  : "Tap a pic, then tap a slot. Tap a filled slot to pick it up."}
              </p>
            </div>

            {/* template style */}
            <TemplateStylePanel
              frameId={frameId}
              onFrameChange={setFrameId}
              paperId={paperId}
              onPaperChange={setPaperId}
              caption={caption}
              onCaptionChange={(text) => {
                setCaption(text);
                setShowCaption(true);
              }}
              showCaption={showCaption}
              onToggleCaption={() => setShowCaption((v) => !v)}
            />

            {/* background image */}
            <TemplateBackgroundPanel
              background={background}
              onUpload={handleBackgroundUpload}
              onChange={(updates) =>
                setBackground((prev) => ({ ...prev, ...updates }))
              }
              onRemove={() => setBackground(DEFAULT_BACKGROUND)}
              moveMode={bgMove}
              onToggleMove={() => {
                const next = !bgMove;
                setBgMove(next);
                if (next) setArmedSticker(null);
              }}
              onReset={() =>
                setBackground((prev) => ({
                  ...prev,
                  fit: "cover",
                  zoom: 1,
                  x: 0.5,
                  y: 0.5,
                }))
              }
            />

            {/* template stickers */}
            <TemplateStickerPanel
              armedSticker={armedSticker}
              onArmSticker={armSticker}
              stickers={templateStickers}
              onUpdateSticker={updateTemplateSticker}
              onRemoveSticker={removeTemplateSticker}
            />

            {/* actions */}
            <div className="space-y-2.5">
              <button
                onClick={handleSave}
                disabled={saving || savingVideo || filledCount === 0}
                className="w-full px-6 py-3.5 bg-pink-500 text-white font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Icon name="download" size={17} strokeWidth={2.1} />
                {saving ? "Composing…" : "Save & Download Layout"}
              </button>
              <button
                onClick={handleDownloadVideo}
                disabled={saving || savingVideo || filledCount === 0}
                className="w-full px-6 py-3.5 bg-butter text-ink font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Icon name="film" size={17} strokeWidth={2.1} />
                {savingVideo ? "Composing video…" : "Download Layout Video"}
              </button>
              <button
                onClick={onBack}
                className="w-full px-6 py-3 bg-white text-ink font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center justify-center gap-2"
              >
                <Icon name="arrowLeft" size={15} strokeWidth={2.2} />
                Back to editing
              </button>
              {onSkip && (
                <button
                  onClick={onSkip}
                  className="w-full px-6 py-2 text-ink-500 hover:text-pink-600 text-xs font-extrabold transition"
                >
                  Skip — save pics individually
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export {
  LAYOUTS,
  TEMPLATE_FRAMES,
  PAPERS,
  defaultLayoutFor,
  composedGeometry,
  gridSize,
  spansFor,
};
