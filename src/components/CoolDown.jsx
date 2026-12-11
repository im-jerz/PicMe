import React from "react";

export default function CoolDown({ seconds, size = 120, total = 5 }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, seconds / total));
  const offset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#FFE0EA"
            strokeWidth={9}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#FF3D84"
            strokeWidth={9}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-4xl text-white leading-none">
            {seconds}s
          </span>
        </div>
      </div>
      <span className="text-xs font-extrabold text-white/90 tracking-wide uppercase">
        Cooldown
      </span>
    </div>
  );
}
