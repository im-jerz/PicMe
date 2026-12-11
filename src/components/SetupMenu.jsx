import React from "react";
import Icon from "./Icon";
import ShotCountSelector from "./ShotCountSelector";

const COUNTDOWN_OPTIONS = [3, 5, 10];
const COOLDOWN_OPTIONS = [3, 5, 8];

function OptionRow({ icon, title, options, value, onChange, toLabel, hint }) {
  return (
    <div className="bg-white rounded-3xl p-5 border-2 border-ink shadow-sticker">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <Icon name={icon} size={17} className="text-pink-500" />
          {title}
        </h3>
        <span className="text-xs font-extrabold text-pink-600 bg-pink-50 border-2 border-pink-200 px-2.5 py-1 rounded-full">
          {toLabel ? toLabel(value) : value}
        </span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`min-w-[3.25rem] px-4 py-2.5 rounded-2xl text-sm font-extrabold transition-all duration-200 ${
              value === opt
                ? "bg-pink-500 text-white border-2 border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-2 border-ink/15 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
            }`}
          >
            {toLabel ? toLabel(opt) : opt}
          </button>
        ))}
      </div>
      {hint && (
        <p className="text-xs text-ink-500 mt-4 font-semibold">{hint}</p>
      )}
    </div>
  );
}

export default function SetupMenu({ settings, onChange, onStart }) {
  const cooldownSeconds = Math.round(settings.cooldownMs / 1000);

  return (
    <div className="max-w-xl mx-auto">
      {/* Title */}
      <div className="text-center mb-7">
        <span className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-pink-500 border-2 border-ink shadow-sticker text-white mb-4 animate-wiggle">
          <Icon name="camera" size={30} strokeWidth={2} />
        </span>
        <h2 className="font-display text-4xl text-ink">
          Before we <span className="marker">shoot!</span>
        </h2>
        <p className="text-ink-500 font-bold text-sm mt-2">
          Set up your round first — you're in charge of everything.
        </p>
      </div>

      <div className="space-y-4">
        {/* How many pics */}
        <ShotCountSelector
          value={settings.shotCount}
          onChange={(n) => onChange({ shotCount: n })}
        />

        {/* Countdown before each shot */}
        <OptionRow
          icon="timer"
          title="Countdown before each shot"
          options={COUNTDOWN_OPTIONS}
          value={settings.countdownSeconds}
          onChange={(v) => onChange({ countdownSeconds: v })}
          toLabel={(v) => `${v}s`}
          hint="How long to wait before each pic — enough time to pose."
        />

        {/* Cooldown between shots */}
        <OptionRow
          icon="hourglass"
          title="Cooldown between shots"
          options={COOLDOWN_OPTIONS}
          value={cooldownSeconds}
          onChange={(v) => onChange({ cooldownMs: v * 1000 })}
          toLabel={(v) => `${v}s`}
          hint="A breather after each pic before the next one. Tap the shutter to skip it."
        />
      </div>

      {/* Start */}
      <button
        type="button"
        onClick={onStart}
        className="mt-7 w-full px-6 py-4 bg-pink-500 text-white font-extrabold text-lg rounded-3xl border-2 border-ink shadow-sticker-lg hover:-translate-y-1 active:translate-y-0 active:shadow-sticker transition-all flex items-center justify-center gap-2.5"
      >
        <Icon name="camera" size={22} strokeWidth={2.1} />
        Start Shooting
      </button>
      <p className="text-center text-xs text-ink-500 mt-4 font-bold flex items-center justify-center gap-1.5">
        <Icon name="lock" size={13} />
        Camera permission is asked when you start
      </p>
    </div>
  );
}

export { COUNTDOWN_OPTIONS, COOLDOWN_OPTIONS };
