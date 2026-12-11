import React, { useState, useEffect, useRef } from "react";
import Camera from "./Camera";
import ImageEditor, { filterCSSFor } from "./ImageEditor";
import SetupMenu from "./SetupMenu";
import LayoutComposer from "./LayoutComposer";
import LandingPage from "./LandingPage";
import Icon from "./Icon";
import { BORDERS } from "./BorderSelector";
import { SHOT_MIN, SHOT_MAX } from "./ShotCountSelector";

const DEFAULT_SETTINGS = {
  shotCount: 3,
  countdownSeconds: 3,
  cooldownMs: 5000,
};
const COUNTDOWN_CHOICES = [3, 5, 10];
const COOLDOWN_CHOICES = [3000, 5000, 8000];
const SETTINGS_KEY = "picme-settings";
const LEGACY_SHOT_COUNT_KEY = "picme-shot-count";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const makeSticker = (sticker) => ({
  id: makeId(),
  d: sticker.d,
  label: sticker.label,
  x: 120 + Math.random() * 200,
  y: 90 + Math.random() * 150,
  size: 56 + Math.random() * 28,
  rotation: (Math.random() - 0.5) * 40,
  opacity: 0.9,
});

const borderClassFor = (id) => BORDERS.find((b) => b.id === id)?.style ?? "";
const filterStyleFor = (id) => {
  const css = filterCSSFor(id);
  return css !== "none" ? css : undefined;
};

const revokeShotVideos = (shots) => {
  (shots ?? []).forEach((shot) => {
    if (shot?.videoUrl) {
      try {
        URL.revokeObjectURL(shot.videoUrl);
      } catch (e) {
        /* ignore */
      }
    }
  });
};

function loadSettings() {
  const fallback = { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) ?? {};
      const shotCount = Number(parsed.shotCount);
      const countdownSeconds = Number(parsed.countdownSeconds);
      const cooldownMs = Number(parsed.cooldownMs);
      return {
        shotCount:
          shotCount >= SHOT_MIN && shotCount <= SHOT_MAX
            ? Math.round(shotCount)
            : fallback.shotCount,
        countdownSeconds: COUNTDOWN_CHOICES.includes(countdownSeconds)
          ? countdownSeconds
          : fallback.countdownSeconds,
        cooldownMs: COOLDOWN_CHOICES.includes(cooldownMs)
          ? cooldownMs
          : fallback.cooldownMs,
      };
    }
    // Migrate the old single-value key (picme-shot-count) if present.
    const legacy = Number(window.localStorage.getItem(LEGACY_SHOT_COUNT_KEY));
    if (legacy >= SHOT_MIN && legacy <= SHOT_MAX) {
      return { ...fallback, shotCount: Math.round(legacy) };
    }
  } catch (e) {
    /* localStorage unavailable — fall through to defaults */
  }
  return fallback;
}

export default function App() {
  // Saved gallery photos (each keeps its own filter / border / stickers).
  const [photos, setPhotos] = useState([]);
  // User's shooting preferences, remembered locally between visits.
  const [settings, setSettings] = useState(loadSettings);
  // Landing page first, then setup menu, then camera.
  const [showLanding, setShowLanding] = useState(true);
  const [started, setStarted] = useState(false);
  // The round currently being shot: { shots: [{ id, src }] } or null.
  const [session, setSession] = useState(null);
  // The finished round waiting to be edited: [{ id, src, filter, border, stickers }].
  const [batch, setBatch] = useState(null);
  const [editIndex, setEditIndex] = useState(0);
  // A gallery photo opened for re-editing.
  const [editingId, setEditingId] = useState(null);
  // The finished round is being arranged into a template layout.
  const [composing, setComposing] = useState(false);

  // Refs mirror state so camera callbacks never read stale values.
  const sessionRef = useRef(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const editIndexRef = useRef(0);
  const updateEditIndex = (i) => {
    editIndexRef.current = i;
    setEditIndex(i);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      /* ignore */
    }
  }, [settings]);

  const updateSettings = (patch) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const sessionTaken = session ? session.shots.length : 0;
  const editingPhoto = editingId
    ? photos.find((p) => p.id === editingId) ?? null
    : null;

  /* ---------------- shooting a round ---------------- */

  const handleCapture = (capture) => {
    const shotData =
      typeof capture === "string"
        ? { src: capture, videoBlob: null, videoUrl: null, videoMime: null, videoDurationMs: 0 }
        : capture;
    const previous = sessionRef.current;
    const shots = [
      ...(previous ? previous.shots : []),
      {
        id: makeId(),
        src: shotData.src,
        videoBlob: shotData.videoBlob ?? null,
        videoUrl: shotData.videoUrl ?? null,
        videoMime: shotData.videoMime ?? null,
        videoDurationMs: shotData.videoDurationMs ?? 0,
      },
    ];

    if (shots.length >= settingsRef.current.shotCount) {
      // Round complete - hand every shot over to the editor.
      sessionRef.current = null;
      setSession(null);
      setBatch(
        shots.map((shot) => ({
          ...shot,
          filter: "none",
          border: "none",
          stickers: [],
        }))
      );
      updateEditIndex(0);
    } else {
      sessionRef.current = { shots };
      setSession({ shots });
    }
  };

  const cancelSession = () => {
    const current = sessionRef.current;
    if (current?.shots) revokeShotVideos(current.shots);
    sessionRef.current = null;
    setSession(null);
  };

  // Back to the starting menu (cancels any round in progress).
  const backToSetup = () => {
    cancelSession();
    setStarted(false);
  };

  /* ---------------- editing the round (batch) ---------------- */

  const updateBatchPhoto = (updates) => {
    setBatch((prev) =>
      prev
        ? prev.map((p, i) =>
            i === editIndexRef.current ? { ...p, ...updates } : p
          )
        : prev
    );
  };

  const addStickerToBatch = (sticker) => {
    const photo = batch?.[editIndexRef.current];
    if (!photo) return;
    updateBatchPhoto({ stickers: [...photo.stickers, makeSticker(sticker)] });
  };

  const removeStickerFromBatch = (stickerId) => {
    const photo = batch?.[editIndexRef.current];
    if (!photo) return;
    updateBatchPhoto({
      stickers: photo.stickers.filter((s) => s.id !== stickerId),
    });
  };

  const updateStickerInBatch = (stickerId, updates) => {
    const photo = batch?.[editIndexRef.current];
    if (!photo) return;
    updateBatchPhoto({
      stickers: photo.stickers.map((s) =>
        s.id === stickerId ? { ...s, ...updates } : s
      ),
    });
  };

  const finishBatch = () => {
    if (!batch) return;
    const saved = batch.map((p) => ({ ...p, timestamp: new Date() }));
    setPhotos((prev) => [...saved, ...prev]);
    setBatch(null);
    setComposing(false);
    updateEditIndex(0);
  };

  const cancelBatch = () => {
    if (batch) revokeShotVideos(batch);
    setBatch(null);
    setComposing(false);
    updateEditIndex(0);
  };

  /* Save the composed layout (plus the individual shots) to the gallery. */
  const handleLayoutSave = (composedSrc, layoutConfig) => {
    if (!batch) return;
    const now = new Date();
    const composed = {
      id: makeId(),
      src: composedSrc,
      timestamp: now,
      composed: true,
      filter: "none",
      border: "none",
      stickers: [],
      layout: layoutConfig ?? null,
    };
    const individuals = batch.map((p) => ({ ...p, timestamp: now }));
    setPhotos((prev) => [composed, ...individuals, ...prev]);
    setBatch(null);
    setComposing(false);
    updateEditIndex(0);
  };

  /* ---------------- editing one gallery photo ---------------- */

  const updatePhoto = (id, updates) =>
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

  const addStickerToPhoto = (id, sticker) =>
    setPhotos((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, stickers: [...p.stickers, makeSticker(sticker)] }
          : p
      )
    );

  const removeStickerFromPhoto = (id, stickerId) =>
    updatePhoto(id, {
      stickers: editingPhoto.stickers.filter((s) => s.id !== stickerId),
    });

  const updateStickerInPhoto = (id, stickerId, updates) =>
    updatePhoto(id, {
      stickers: editingPhoto.stickers.map((s) =>
        s.id === stickerId ? { ...s, ...updates } : s
      ),
    });

  /* ---------------- render ---------------- */

  const appShell = (children) => (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-cream-50 border-b-2 border-ink">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-pink-500 border-2 border-ink shadow-sticker text-white rotate-[-3deg]">
              <Icon name="camera" size={21} strokeWidth={2} />
            </span>
            <div>
              <h1 className="font-display text-3xl leading-none text-ink">
                Pic<span className="marker">Me</span>
              </h1>
              <p className="text-ink-500 text-xs font-extrabold tracking-wide uppercase mt-0.5">
                Cute Photobooth
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-ink shadow-sticker text-xs font-extrabold text-ink">
              <Icon name="heart" size={13} className="text-pink-500" filled />
              <span className="hidden sm:inline">{photos.length} memories</span>
              <span className="sm:hidden">{photos.length}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        {children}
      </main>


    </div>
  );

  /* Arranging the finished round into a template layout */
  if (composing && batch) {
    return appShell(
      <LayoutComposer
        photos={batch}
        onBack={() => setComposing(false)}
        onSkip={finishBatch}
        onSave={handleLayoutSave}
      />
    );
  }

  /* Batch editor for the round that was just shot */
  if (batch) {
    const photo = batch[editIndex];
    const isLast = editIndex === batch.length - 1;

    return appShell(
      <ImageEditor
        imageSrc={photo.src}
        filter={photo.filter}
        onFilterChange={(f) => updateBatchPhoto({ filter: f })}
        border={photo.border}
        onBorderChange={(b) => updateBatchPhoto({ border: b })}
        stickers={photo.stickers}
        onAddSticker={addStickerToBatch}
        onRemoveSticker={removeStickerFromBatch}
        onUpdateSticker={updateStickerInBatch}
        onClose={cancelBatch}
        onDownload={() => {}}
        showDownload={false}
        videoUrl={photo.videoUrl}
        videoDownloadName={`picme-shot-${editIndex + 1}-prep.webm`}
        primaryAction={{
          label: isLast ? (
            <>
              <Icon name="film" size={17} strokeWidth={2.1} />
              Choose Layout
            </>
          ) : (
            <>
              <Icon name="check" size={16} strokeWidth={2.4} />
              Save &amp; Next Pic
            </>
          ),
          onClick: isLast
            ? () => setComposing(true)
            : () => updateEditIndex(editIndex + 1),
        }}
        header={{
          title: "Edit Your Pics",
          subtitle: `Photo ${editIndex + 1} of ${batch.length}`,
        }}
        footerNav={{
          index: editIndex,
          total: batch.length,
          onPrev: () => updateEditIndex(Math.max(0, editIndex - 1)),
          onNext: () =>
            updateEditIndex(Math.min(batch.length - 1, editIndex + 1)),
        }}
        strip={{
          items: batch.map((p) => p.src),
          activeIndex: editIndex,
          onSelect: updateEditIndex,
        }}
      />
    );
  }

  /* Re-editing a photo that is already in the gallery */
  if (editingPhoto) {
    return appShell(
      <ImageEditor
        imageSrc={editingPhoto.src}
        filter={editingPhoto.filter}
        onFilterChange={(f) => updatePhoto(editingPhoto.id, { filter: f })}
        border={editingPhoto.border}
        onBorderChange={(b) => updatePhoto(editingPhoto.id, { border: b })}
        stickers={editingPhoto.stickers}
        onAddSticker={(sticker) => addStickerToPhoto(editingPhoto.id, sticker)}
        onRemoveSticker={(stickerId) =>
          removeStickerFromPhoto(editingPhoto.id, stickerId)
        }
        onUpdateSticker={(stickerId, updates) =>
          updateStickerInPhoto(editingPhoto.id, stickerId, updates)
        }
        onClose={() => setEditingId(null)}
        onDownload={() => setEditingId(null)}
        videoUrl={editingPhoto.videoUrl}
        videoDownloadName={`picme-photo-prep.webm`}
        primaryAction={{
          label: (
            <>
              <Icon name="check" size={17} strokeWidth={2.4} />
              Done
            </>
          ),
          onClick: () => setEditingId(null),
        }}
        header={{
          title: "Edit Your Photo",
          subtitle: `From your gallery · ${new Date(
            editingPhoto.timestamp
          ).toLocaleString()}`,
        }}
      />
    );
  }

  /* Landing page */
  if (showLanding) {
    return appShell(<LandingPage onStart={() => setShowLanding(false)} />);
  }

  /* Starting menu — the camera stays hidden until the user starts */
  if (!started) {
    return appShell(
      <section className="bg-white/70 rounded-4xl p-6 md:p-8 border-2 border-ink shadow-sticker">
        <SetupMenu
          settings={settings}
          onChange={updateSettings}
          onStart={() => setStarted(true)}
        />
      </section>
    );
  }

  /* Camera + gallery */
  return appShell(
    <div className="space-y-10">
      {/* Camera section */}
      <section className="bg-white rounded-4xl p-6 border-2 border-ink shadow-sticker">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-100 border-2 border-ink text-xs font-extrabold text-ink">
              <Icon name="film" size={13} className="text-pink-600" />
              {settings.shotCount} {settings.shotCount === 1 ? "pic" : "pics"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-butter/70 border-2 border-ink text-xs font-extrabold text-ink">
              <Icon name="timer" size={13} />
              {settings.countdownSeconds}s countdown
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mint/70 border-2 border-ink text-xs font-extrabold text-ink">
              <Icon name="hourglass" size={13} />
              {Math.round(settings.cooldownMs / 1000)}s cooldown
            </span>
          </div>
          <button
            onClick={backToSetup}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white text-ink text-xs font-extrabold border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all"
          >
            <Icon name="sliders" size={14} />
            Change settings
          </button>
        </div>
        <Camera
          onCapture={handleCapture}
          cooldownMs={settings.cooldownMs}
          countdownSeconds={settings.countdownSeconds}
          sessionTotal={settings.shotCount}
          sessionTaken={sessionTaken}
          onCancelSession={cancelSession}
        />
      </section>

      {/* Gallery */}
      {photos.length > 0 && (
        <section>
          <h2 className="font-display text-3xl text-ink mb-5 flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-butter border-2 border-ink text-ink rotate-[2deg]">
              <Icon name="gallery" size={17} strokeWidth={2.1} />
            </span>
            Your Gallery
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative bg-white rounded-3xl border-2 border-ink shadow-sticker p-2 pb-3 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-sticker-lg"
                onClick={() => setEditingId(photo.id)}
              >
                <div
                  className={`rounded-2xl overflow-hidden ${borderClassFor(
                    photo.border
                  )}`}
                >
                  <img
                    src={photo.src}
                    alt="Photo"
                    style={{ filter: filterStyleFor(photo.filter) }}
                    className="w-full aspect-square object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                {photo.composed ? (
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-white bg-pink-500 border border-ink px-2 py-0.5 rounded-full">
                    <Icon name="film" size={10} strokeWidth={2.4} />
                    Layout
                  </span>
                ) : null}
                {photo.videoUrl ? (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-ink bg-butter border border-ink px-2 py-0.5 rounded-full">
                    <Icon name="film" size={10} strokeWidth={2.4} />
                    Video
                  </span>
                ) : null}
                <p className="text-[11px] font-extrabold text-ink-500 text-center mt-2 tracking-wide">
                  {new Date(photo.timestamp).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {photos.length === 0 && (
        <div className="text-center py-14">
          <span className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white border-2 border-ink shadow-sticker text-pink-500 mb-5 animate-float">
            <Icon name="image" size={34} />
          </span>
          <p className="text-ink font-extrabold text-lg">
            No photos yet — hit the shutter to start!
          </p>
        </div>
      )}
    </div>
  );
}
