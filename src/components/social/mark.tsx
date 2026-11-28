import { INK } from "./palette";

/** The logo mark with its colours written in; `radius` is 0 for an app icon. */
export function CardMark({ size, radius = 6 }: { size: number; radius?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx={radius} fill={INK.paint} />
      <path
        d="M11 15v-3.6a5 5 0 0 1 10 0V15"
        fill="none"
        stroke={INK.onPaint}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect x="7.5" y="14" width="17" height="12" rx="2.4" fill={INK.onPaint} />
      <path d="M16 17v6" stroke={INK.paint} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M13.4 18.5l5.2 3" stroke={INK.paint} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M18.6 18.5l-5.2 3" stroke={INK.paint} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
