import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { HERO_CONTENT } from '../../data/content';
import KvartLogo from '../ui/KvartLogo';
import RichCopy from '../ui/RichCopy';

/**
 * Opening full-viewport hero section with animated KVART wordmark, radial glow, and scroll indicator.
 */
export default function HeroSection({ ready }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (!ready) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const letters = section.querySelectorAll('[data-hero-letter]');
      const fades = section.querySelectorAll('[data-hero-fade]');

      gsap.fromTo(
        letters,
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.065,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        }
      );

      gsap.fromTo(
        fades,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          delay: 0.2,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, section);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section ref={sectionRef} id="top" className="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__top">
        <span className="label" data-hero-fade="true">
          {HERO_CONTENT.topLeft}
        </span>
        <span className="label hero__top-center" data-hero-fade="true">
          {HERO_CONTENT.topCenter}
        </span>
        <span className="label" data-hero-fade="true">
          {HERO_CONTENT.topRight}
        </span>
      </div>

      <div className="hero__logo-wrap">
        <KvartLogo className="hero__logo" withLetterAttrs />
      </div>

      <div className="hero__bottom">
        <p className="hero__tagline" data-hero-fade="true">
          <RichCopy segments={HERO_CONTENT.tagline} />
        </p>
        <div className="hero__scroll" data-hero-fade="true">
          <span className="label">{HERO_CONTENT.scrollLabel}</span>
          <span className="hero__scroll-line" aria-hidden="true" />
        </div>
        <div className="hero__note label" data-hero-fade="true">
          {HERO_CONTENT.noteLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
    </section>
  );
}
