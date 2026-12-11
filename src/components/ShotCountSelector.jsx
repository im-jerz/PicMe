import React from "react";
import Icon from "./Icon";

/** Pics per round: 1–20 (long enough for a big strip or collage). */
export const SHOT_MAX = 20;
export const SHOT_MIN = 1;
export const SHOT_OPTIONS = Array.from(
  { length: SHOT_MAX - SHOT_MIN + 1 },
  (_, i) => SHOT_MIN + i
);

export default function ShotCountSelector({
  value,
  onChange,
  disabled = false,
}) {
  return (
    <div className="bg-white rounded-3xl p-5 border-2 border-ink shadow-sticker">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
          <Icon name="film" size={17} className="text-pink-500" />
          How many pics this round?
        </h3>
        <span className="text-xs font-extrabold text-pink-600 bg-pink-50 border-2 border-pink-200 px-2.5 py-1 rounded-full">
          {value} {value === 1 ? "pic" : "pics"}
        </span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {SHOT_OPTIONS.map((n) => (
          <button
            key={n}
            type="button"
            disabled={disabled}
            onClick={() => onChange(n)}
            title={`${n} ${n === 1 ? "pic" : "pics"}`}
            className={`px-2 py-2.5 rounded-2xl text-sm font-extrabold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
              value === n
                ? "bg-pink-500 text-white border-2 border-ink -translate-y-0.5 shadow-sticker"
                : "bg-cream-100 text-ink border-2 border-ink/15 hover:border-pink-400 hover:-translate-y-0.5 hover:shadow-sticker"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <p className="text-xs text-ink-500 mt-4 font-semibold">
        They'll be taken one after another — you can edit them all afterwards,
        then drop them into a template.
      </p>
    </div>
  );
}
