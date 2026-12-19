import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VISIT_CONTENT } from '../../data/content';
import AnimatedLineLink from '../ui/AnimatedLineLink';
import MagneticCircleButton from '../ui/MagneticCircleButton';
import RichCopy from '../ui/RichCopy';
import SectionHead from '../ui/SectionHead';

gsap.registerPlugin(ScrollTrigger);

/**
 * Visit section ("Svrati na kafu.") featuring magnetic CTA circle and 3-column info grid.
 */
export default function VisitSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelector('.visit__title'), {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          once: true,
        },
      });

      gsap.from(section.querySelectorAll('.visit__col'), {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section.querySelector('.visit__grid'),
          start: 'top 92%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="svrati" className="section visit">
      <SectionHead number={VISIT_CONTENT.number} label={VISIT_CONTENT.label} />

      <div className="visit__head">
        <h2 className="visit__title">
          <RichCopy segments={VISIT_CONTENT.title} />
        </h2>
        <MagneticCircleButton
          href={VISIT_CONTENT.cta.href}
          label={VISIT_CONTENT.cta.label}
          cursorLabel={VISIT_CONTENT.cta.cursorLabel}
        />
      </div>

      <div className="visit__grid">
        {VISIT_CONTENT.columns.map((col) => (
          <div key={col.id} className="visit__col">
            <span className="label">{col.label}</span>
            {col.type === 'hours' ? (
              <dl className="visit__hours">
                {col.hours.map((entry) => (
                  <div key={entry.day}>
                    <dt>{entry.day}</dt>
                    <dd>{entry.time}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <>
                <p>{col.text}</p>
                {col.link ? (
                  <AnimatedLineLink
                    href={col.link.href}
                    label={col.link.label}
                    external={col.link.external}
                  />
                ) : null}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
