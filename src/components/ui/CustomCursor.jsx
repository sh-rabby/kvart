import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Dual-element difference-mode custom cursor for fine-pointer devices.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [cursorLabel, setCursorLabel] = useState('');
  const [ringState, setRingState] = useState({ hover: false, label: false, down: false });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return undefined;

    const root = document.documentElement;
    root.classList.add('has-cursor');

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });

    const onMove = (e) => {
      root.classList.add('cursor-visible');
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const target = e.target?.closest?.('a, button, [role="tab"], [data-cursor-label]');
      if (target) {
        const label = target.getAttribute('data-cursor-label') || '';
        setCursorLabel(label);
        setRingState((prev) => ({ ...prev, hover: !label, label: Boolean(label) }));
      } else {
        setCursorLabel('');
        setRingState((prev) => ({ ...prev, hover: false, label: false }));
      }
    };

    const onDown = () => setRingState((prev) => ({ ...prev, down: true }));
    const onUp = () => setRingState((prev) => ({ ...prev, down: false }));
    const onLeave = () => root.classList.remove('cursor-visible');

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      root.classList.remove('has-cursor', 'cursor-visible');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const ringClasses = [
    'cursor-ring',
    ringState.hover ? 'is-hover' : '',
    ringState.label ? 'has-label' : '',
    ringState.down ? 'is-down' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className={ringClasses} aria-hidden="true">
        <span>{cursorLabel}</span>
      </div>
    </>
  );
}
