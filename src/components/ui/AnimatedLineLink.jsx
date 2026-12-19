/**
 * Monospace uppercase link with animated hairline underline reveal on hover.
 */
export default function AnimatedLineLink({
  href,
  label,
  arrow = '↗',
  external = false,
  className = '',
  onClick,
}) {
  return (
    <a
      href={href}
      className={`link ${className}`.trim()}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}{' '}
      {arrow ? <span aria-hidden="true">{arrow}</span> : null}
    </a>
  );
}
