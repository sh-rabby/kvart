import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STATEMENT_CONTENT } from '../../data/content';
import RichCopy from '../ui/RichCopy';

gsap.registerPlugin(ScrollTrigger);

/**
 * Sticky community statement section ("Ovde se svi znamo.") using difference blending over the 3D cup.
 */
export default function StatementSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const lines = section.querySelectorAll('.reveal-line-inner');
      const sub = section.querySelector('.statement__sub');

      gsap.fromTo(
        lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          stagger: 0.12,
          duration: 0.95,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 55%',
            end: 'center center',
            scrub: 0.4,
          },
        }
      );

      gsap.fromTo(
        sub,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 0.85,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 35%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="zajednica" className="statement">
      <div className="statement__sticky">
        <span className="label statement__label">{STATEMENT_CONTENT.label}</span>
        <h2 className="statement__text">
          {STATEMENT_CONTENT.lines.map((segments, idx) => (
            <span key={idx} className="reveal-line-clip">
              <span className="reveal-line-inner">
                <RichCopy segments={segments} />
              </span>
            </span>
          ))}
        </h2>
        <p className="statement__sub">{STATEMENT_CONTENT.sub}</p>
      </div>
    </section>
  );
}
