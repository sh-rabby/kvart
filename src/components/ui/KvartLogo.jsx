import { KVART_PATHS } from '../../data/content';

/**
 * Reusable geometric KVART wordmark SVG using the exact 5 letter paths.
 */
export default function KvartLogo({
  className = '',
  ariaLabel,
  ariaHidden = true,
  withLetterAttrs = false,
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 812 223"
      fill="currentColor"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
    >
      {KVART_PATHS.map((item) => (
        <path
          key={item.letter}
          d={item.d}
          fillRule="evenodd"
          {...(withLetterAttrs ? { 'data-hero-letter': item.letter } : {})}
        />
      ))}
    </svg>
  );
}
