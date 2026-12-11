import React from "react";

/**
 * Hand-drawn-feeling stroke icon set (24×24 grid, currentColor).
 * Replaces every emoji in the UI chrome.
 */
const PATHS = {
  camera: (
    <>
      <path d="M3.2 8.6A2.4 2.4 0 0 1 5.6 6.2h2.3l1.3-2.1a1.6 1.6 0 0 1 1.4-.8h3a1.6 1.6 0 0 1 1.4.8l1.3 2.1h2.3a2.4 2.4 0 0 1 2.4 2.4v8.6a2.4 2.4 0 0 1-2.4 2.4H5.6a2.4 2.4 0 0 1-2.4-2.4z" />
      <circle cx="12" cy="13" r="3.7" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.6" />
      <path d="M7.5 5v14M16.5 5v14M3 9.6h4.5M3 14.4h4.5M16.5 9.6H21M16.5 14.4H21" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13.2" r="8.3" />
      <path d="M12 9v4.2l2.9 2.1M9.2 2.6h5.6" />
    </>
  ),
  hourglass: (
    <>
      <path d="M6.8 3.4h10.4M6.8 20.6h10.4" />
      <path d="M8.4 3.4v3.4c0 1.7 1.7 2.8 3.6 4.2 1.9-1.4 3.6-2.5 3.6-4.2V3.4" />
      <path d="M8.4 20.6v-3.4c0-1.7 1.7-2.8 3.6-4.2 1.9 1.4 3.6 2.5 3.6 4.2v3.4" />
    </>
  ),
  gallery: (
    <>
      <rect x="3" y="6.6" width="13.4" height="12.8" rx="2.6" />
      <path d="M7.6 4.4h9.2a2.6 2.6 0 0 1 2.6 2.6v9.4" />
      <circle cx="8" cy="11" r="1.4" />
      <path d="M4.6 17.6l3.8-3.8a1.4 1.4 0 0 1 2 0l2.6 2.6" />
    </>
  ),
  image: (
    <>
      <rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.6" />
      <circle cx="9" cy="10" r="1.7" />
      <path d="M4.6 17.4l4.2-4.2a1.4 1.4 0 0 1 2 0l2.8 2.8M13.6 13.8l1.4-1.4a1.4 1.4 0 0 1 2 0l2.4 2.4" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3.2c-5 0-9 3.7-9 8.9 0 5 3.9 8.7 8.7 8.7 1.5 0 2.2-.9 2.2-2 0-1.5-1.2-1.8-1.2-3.1 0-1.3 1-2.1 2.4-2.1h1.7a4.6 4.6 0 0 0 4.6-4.6c0-3.5-4.2-5.8-9.4-5.8z" />
      <circle cx="7.8" cy="9.2" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.2" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="7.2" cy="13.8" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
  frame: (
    <>
      <path d="M4.2 8.4V6.2a2 2 0 0 1 2-2h2.2M15.6 4.2h2.2a2 2 0 0 1 2 2v2.2M19.8 15.6v2.2a2 2 0 0 1-2 2h-2.2M8.4 19.8H6.2a2 2 0 0 1-2-2v-2.2" />
      <rect x="8.4" y="8.4" width="7.2" height="7.2" rx="1.2" />
    </>
  ),
  sparkles: (
    <>
      <path d="M10.5 3l1.7 4.6L16.8 9.3l-4.6 1.7L10.5 15.6 8.8 11 4.2 9.3 8.8 7.6z" />
      <path d="M17.6 14.4l.85 2.3 2.3.85-2.3.85-.85 2.3-.85-2.3-2.3-.85 2.3-.85z" />
    </>
  ),
  download: (
    <>
      <path d="M12 3.4v11.2M7.4 10.4L12 15l4.6-4.6" />
      <path d="M4.4 17.4v1.4a2.2 2.2 0 0 0 2.2 2.2h10.8a2.2 2.2 0 0 0 2.2-2.2v-1.4" />
    </>
  ),
  save: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M8.1 12.3l2.7 2.7 5.1-5.4" />
    </>
  ),
  check: <path d="M4.6 12.6l5 5 9.8-11" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  sliders: (
    <>
      <path d="M4 7.2h8.4M17.6 7.2h2.4M4 16.8h2.4M11.6 16.8H20" />
      <circle cx="15.2" cy="7.2" r="2.3" />
      <circle cx="9.2" cy="16.8" r="2.3" />
    </>
  ),
  flip: (
    <>
      <path d="M4.6 12a7.4 7.4 0 0 1 12.8-5.1M19.4 12a7.4 7.4 0 0 1-12.8 5.1" />
      <path d="M17.4 2.9v4h-4M6.6 21.1v-4h4" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20.2 3.8v4h-4" />
    </>
  ),
  arrowLeft: <path d="M14.6 5.6L8.2 12l6.4 6.4" />,
  arrowRight: <path d="M9.4 5.6L15.8 12l-6.4 6.4" />,
  heart: (
    <path d="M12 20.4C7 16.7 3.8 13.8 3.8 10.2A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 8.2 2.5c0 3.6-3.2 6.5-8.2 10.2z" />
  ),
  lock: (
    <>
      <rect x="5.4" y="10.4" width="13.2" height="9.6" rx="2.6" />
      <path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6" />
    </>
  ),
  trash: (
    <>
      <path d="M4.4 6.6h15.2M9.4 6.6V5.1a1.6 1.6 0 0 1 1.6-1.6h2a1.6 1.6 0 0 1 1.6 1.6v1.5" />
      <path d="M6.6 6.6l.8 11.9a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9l.8-11.9" />
      <path d="M10 10.4v6.2M14 10.4v6.2" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20l1-3.9L15.7 5.4a2.1 2.1 0 0 1 3 3L8 19.1z" />
      <path d="M13.6 7.5l3 3" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.4l8.6 4.6L12 12.6 3.4 8z" />
      <path d="M4.4 12.4L12 16.6l7.6-4.2M4.4 16.4L12 20.6l7.6-4.2" />
    </>
  ),
  plus: <path d="M12 5.2v13.6M5.2 12h13.6" />,
  sticker: (
    <>
      <path d="M14.5 3.2H7.4A2.6 2.6 0 0 0 4.8 5.8v7.1a2.6 2.6 0 0 0 2.6 2.6h1.2l4.4 4.4a1.3 1.3 0 0 0 2.2-.9v-3.5h-.7a2.6 2.6 0 0 1-2.6-2.6V5.8a2.6 2.6 0 0 1 2.6-2.6z" />
      <path d="M9 8.4h5M9 12h3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.2V12l3.4 2" />
    </>
  ),
};

export default function Icon({
  name,
  size = 20,
  strokeWidth = 1.9,
  className = "",
  style,
  filled = false,
}) {
  const content = PATHS[name];
  if (!content) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  );
}

export { PATHS as ICON_PATHS };
