/**
 * The LC monogram, drawn inline rather than loaded from logo.svg so it can use
 * currentColor: it follows the surrounding text colour and stays visible in
 * both light and dark mode.
 */
export function LogoMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      // Decorative: the logo repeats a name the surrounding link or heading
      // already gives, and it shares the page with an actual portrait whose
      // alt is the name.
      aria-hidden="true"
      focusable="false"
      className={className ?? "text-[var(--awrs-text)]"}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M27 30 V70 H49" />
        <path d="M73.6 33 A20 20 0 1 0 73.6 67" />
      </g>
    </svg>
  );
}
