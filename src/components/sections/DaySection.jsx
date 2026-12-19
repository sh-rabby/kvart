import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DAY_CONTENT } from '../../data/content';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned horizontal 4-chapter story ("Dan u Kvartu") with smooth color palette transitions.
 */
export default function DaySection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    if (!section || !track || !progress) return undefined;

    const panels = DAY_CONTENT.panels;
    const totalShiftPercent = (-100 * (panels.length - 1)) / panels.length;

    const ctx = gsap.context(() => {
      const master = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.6,
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.8}`,
          invalidateOnRefresh: true,
          onLeave: () => {
            document.documentElement.style.setProperty('--nav-fg', '#eadcc7');
          },
          onLeaveBack: () => {
            document.documentElement.style.setProperty('--nav-fg', '#eadcc7');
          },
        },
      });

      master.to(
        track,
        {
          xPercent: totalShiftPercent,
          ease: 'none',
          duration: 3,
        },
        0
      );

      master.to(
        progress,
        {
          scaleX: 1,
          ease: 'none',
          duration: 3,
        },
        0
      );

      // Strictly within [0..3] so Panel 2, 3, and 4 reach 100% of their target colors on arrival
      const transitionStarts = [0.35, 1.35, 2.35];
      panels.forEach((panel, index) => {
        if (index === 0) return;
        const at = transitionStarts[index - 1];
        master.to(
          section,
          {
            '--day-bg': panel.bg,
            '--day-fg': panel.fg,
            duration: 0.6,
            ease: 'power1.inOut',
          },
          at
        );
        master.to(
          document.documentElement,
          {
            '--nav-fg': panel.navFg,
            duration: 0.6,
            ease: 'power1.inOut',
          },
          at
        );
      });
    }, section);

    return () => {
      document.documentElement.style.setProperty('--nav-fg', '#eadcc7');
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="dan" className="day">
      <div className="day__head">
        <span className="label">{DAY_CONTENT.headLabel}</span>
        <span className="label day__hint">{DAY_CONTENT.headHint}</span>
      </div>

      <div ref={trackRef} className="day__track">
        {DAY_CONTENT.panels.map((panel) => (
          <article key={panel.id} className="day__panel">
            <span className="day__time" aria-hidden="true">
              {panel.timeBg}
            </span>
            <div className="day__copy">
              <span className="label">{panel.eyebrow}</span>
              <h2 className="day__title">
                {panel.titleTop}
                <em>{panel.titleEm}</em>
              </h2>
              <p className="day__text">{panel.text}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="day__progress">
        <div className="day__bar">
          <span ref={progressRef} />
        </div>
        <ol>
          {DAY_CONTENT.timeline.map((hour) => (
            <li key={hour}>{hour}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
