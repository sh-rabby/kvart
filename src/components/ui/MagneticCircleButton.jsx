import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Circular caramel CTA button with subtle magnetic pointer attraction on desktop.
 */
export default function MagneticCircleButton({
  href,
  label,
  cursorLabel = 'Mapa',
  className = '',
  external = true,
}) {
  const buttonRef = useRef(null);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' });

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
      xTo(dx);
      yTo(dy);
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);

    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <a
      ref={buttonRef}
      href={href}
      className={`visit__cta ${className}`.trim()}
      data-cursor-label={cursorLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span>{label}</span>
      <span className="visit__cta-arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
