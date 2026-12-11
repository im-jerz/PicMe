import React from "react";
import Icon from "./Icon";

const FEATURES = [
  {
    icon: "camera",
    title: "Strike a pose",
    text: "Set your shots, countdown, and cooldown — then let the booth run.",
    color: "bg-pink-100",
  },
  {
    icon: "film",
    title: "Prep video clips",
    text: "Every shot saves a prep clip, plus a full layout video you can download.",
    color: "bg-butter",
  },
  {
    icon: "palette",
    title: "Style your strip",
    text: "Filters, stickers, frames, and layouts — make it feel like yours.",
    color: "bg-mint/70",
  },
];

export default function LandingPage({ onStart }) {
  return (
    <div className="space-y-8">
      <section className="bg-white/70 rounded-4xl p-6 md:p-10 border-2 border-ink shadow-sticker overflow-hidden relative">
        <div className="absolute -top-3 left-10 tape w-28 h-8 rotate-[-4deg]" aria-hidden="true" />
        <div className="absolute top-6 right-6 hidden sm:inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-butter border-2 border-ink shadow-sticker rotate-[8deg] text-ink">
          <Icon name="sparkles" size={28} />
        </div>

        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border-2 border-ink shadow-sticker text-xs font-extrabold text-ink mb-5">
            <Icon name="heart" size={13} className="text-pink-500" filled />
            your cute little web photobooth
          </p>

          <div className="flex items-center gap-4 mb-4">
            <span className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-pink-500 border-2 border-ink shadow-sticker text-white rotate-[-4deg] shrink-0">
              <Icon name="camera" size={30} strokeWidth={2} />
            </span>
            <div>
              <h2 className="font-display text-5xl md:text-6xl leading-none text-ink">
                Pic<span className="marker">Me</span>
              </h2>
              <p className="text-ink-500 text-sm font-extrabold tracking-wide uppercase mt-2">
                snap · style · keep
              </p>
            </div>
          </div>

          <p className="text-ink text-lg md:text-xl font-semibold max-w-2xl leading-relaxed mt-5">
            A cozy photobooth for your best poses. Take a round of shots, capture
            the prep moments, then build a layout you’ll actually want to save.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onStart}
              className="px-7 py-3.5 bg-pink-500 text-white font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center gap-2"
            >
              <Icon name="camera" size={18} strokeWidth={2.1} />
              Open the Booth
            </button>
            <span className="text-xs font-extrabold text-ink-500">
              no sign-up · photos stay on your device
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className="bg-white rounded-3xl p-5 border-2 border-ink shadow-sticker"
          >
            <span
              className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl ${feature.color} border-2 border-ink text-ink mb-4`}
            >
              <Icon name={feature.icon} size={20} />
            </span>
            <h3 className="font-display text-2xl text-ink mb-2">{feature.title}</h3>
            <p className="text-sm text-ink-500 font-semibold leading-relaxed">
              {feature.text}
            </p>
          </div>
        ))}
      </section>

      <section className="bg-cream-50 rounded-3xl p-5 border-2 border-dashed border-ink/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border-2 border-ink text-pink-500">
            <Icon name="image" size={18} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink">Ready when you are.</p>
            <p className="text-xs font-semibold text-ink-500">
              Pick your settings, take your shots, download your layout.
            </p>
          </div>
        </div>
        <button
          onClick={onStart}
          className="px-5 py-2.5 bg-white text-ink font-extrabold rounded-2xl border-2 border-ink shadow-sticker hover:-translate-y-0.5 active:translate-y-0 active:shadow-none transition-all flex items-center gap-2"
        >
          Start
          <Icon name="arrowRight" size={15} strokeWidth={2.2} />
        </button>
      </section>
    </div>
  );
}
