/** The Stackroost mark: three stacked bars and the ember rising above them. */
export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect
        x="16"
        y="80"
        width="88"
        height="18"
        rx="9"
        className="fill-foreground"
        fillOpacity="0.45"
      />
      <rect
        x="28"
        y="57"
        width="64"
        height="18"
        rx="9"
        className="fill-foreground"
        fillOpacity="0.72"
      />
      <rect x="40" y="34" width="40" height="18" rx="9" className="fill-foreground" />
      <circle
        cx="60"
        cy="16"
        r="14"
        fill="none"
        className="stroke-ember"
        strokeOpacity="0.35"
        strokeWidth="2.5"
      />
      <circle cx="60" cy="16" r="8" className="fill-ember" />
    </svg>
  );
}
