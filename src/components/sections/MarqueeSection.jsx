import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MARQUEE_ITEMS } from '../../data/content';

gsap.registerPlugin(ScrollTrigger);

/**
 * Infinite horizontal coffee marquee alternating Archivo bold display and caramel serif italics.
 */
export default function MarqueeSection() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const loop = gsap.to(track, {
        xPercent: -50,
        duration: 28,
        ease: 'none',
        repeat: -1,
      });

      ScrollTrigger.create({
        trigger: track,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocity = Math.min(2.6, Math.abs(self.getVelocity()) / 700);
          gsap.to(loop, {
            timeScale: 1 + velocity,
            duration: 0.35,
            overwrite: true,
            onComplete: () => {
              gsap.to(loop, { timeScale: 1, duration: 0.8 });
            },
          });
        },
      });
    }, track);

    return () => ctx.revert();
  }, []);

  const renderRow = (rowKey) => (
    <div key={rowKey} className="marquee__row">
      {MARQUEE_ITEMS.map((item, idx) => (
        <span
          key={`${rowKey}-${idx}`}
          className={`marquee__item ${item.serif ? 'marquee__item--serif' : ''}`.trim()}
        >
          {item.text}
          <span className="marquee__star" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <section className="marquee" aria-label="Ponuda napitaka">
      <div ref={trackRef} className="marquee__track">
        {renderRow('row-a')}
        {renderRow('row-b')}
      </div>
    </section>
  );
}
