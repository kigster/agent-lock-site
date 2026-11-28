/**
 * The mark: a padlock whose keyhole is a glob asterisk, on a plate of brand
 * red. `src/app/icon.svg` is the same drawing with the colours written in.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="6" fill="var(--brand)" />
      <path d="M11 15v-3.6a5 5 0 0 1 10 0V15" fill="none" stroke="var(--on-brand)" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="7.5" y="14" width="17" height="12" rx="2.4" fill="var(--on-brand)" />
      <g stroke="var(--brand)" strokeWidth="1.7" strokeLinecap="round">
        <path d="M16 17v6" />
        <path d="M13.4 18.5l5.2 3" />
        <path d="M18.6 18.5l-5.2 3" />
      </g>
    </svg>
  );
}
