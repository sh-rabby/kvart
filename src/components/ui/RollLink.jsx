/**
 * Dual-layer vertical rolling text link used in the fixed header navigation.
 */
export default function RollLink({
  href,
  label,
  className = '',
  onClick,
  ariaLabel,
  cursorLabel,
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
      {...(cursorLabel ? { 'data-cursor-label': cursorLabel } : {})}
    >
      <span className="roll" data-text={label}>
        <span>{label}</span>
      </span>
    </a>
  );
}
