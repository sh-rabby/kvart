import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MANIFESTO_CONTENT } from '../../data/content';
import SectionHead from '../ui/SectionHead';

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial manifesto section featuring scroll-scrubbed word-by-word opacity reveal.
 */
export default function ManifestoSection() {
  const sectionRef = useRef(null);

  const wordTokens = useMemo(() => {
    const tokens = [];
    MANIFESTO_CONTENT.headline.forEach((seg, segIdx) => {
      const content = seg.em || seg.text || '';
      const isEm = Boolean(seg.em);
      content.split(/(\s+)/).forEach((part, partIdx) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          tokens.push({ key: `sp-${segIdx}-${partIdx}`, space: true, text: ' ' });
        } else {
          tokens.push({ key: `wd-${segIdx}-${partIdx}`, space: false, text: part, em: isEm });
        }
      });
    });
    return tokens;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll('.manifesto__word');
      gsap.fromTo(
        words,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: section.querySelector('.manifesto__text'),
            start: 'top 78%',
            end: 'bottom 45%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        section.querySelector('.manifesto__foot'),
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section.querySelector('.manifesto__foot'),
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="manifest" className="section manifesto">
      <SectionHead number={MANIFESTO_CONTENT.number} label={MANIFESTO_CONTENT.label} />

      <h2 className="manifesto__text">
        {wordTokens.map((token) =>
          token.space ? (
            ' '
          ) : (
            <span key={token.key} className="manifesto__word">
              {token.em ? <em>{token.text}</em> : token.text}
            </span>
          )
        )}
      </h2>

      <div className="manifesto__foot">
        <p className="manifesto__note">{MANIFESTO_CONTENT.note}</p>
        <span className="label">{MANIFESTO_CONTENT.signature}</span>
      </div>
    </section>
  );
}
