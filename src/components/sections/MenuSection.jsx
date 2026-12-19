import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MENU_CONTENT } from '../../data/content';
import RichCopy from '../ui/RichCopy';
import SectionHead from '../ui/SectionHead';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive tabbed menu section with slide-up cream row hover inversion and rotating badge.
 */
export default function MenuSection() {
  const [activeId, setActiveId] = useState(MENU_CONTENT.categories[0].id);
  const sectionRef = useRef(null);
  const listRef = useRef(null);

  const activeCategory =
    MENU_CONTENT.categories.find((cat) => cat.id === activeId) ||
    MENU_CONTENT.categories[0];

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const rows = list.querySelectorAll('.menu__row');
    gsap.fromTo(
      rows,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
    return undefined;
  }, [activeId]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelector('.menu__title'), {
        y: 32,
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
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="meni" className="section menu">
      <SectionHead number={MENU_CONTENT.number} label={MENU_CONTENT.label} />

      <div className="menu__grid">
        <div>
          <h2 className="menu__title">
            <RichCopy segments={MENU_CONTENT.title} />
          </h2>

          <div className="menu__tabs" role="tablist" aria-label="Kategorije menija">
            {MENU_CONTENT.categories.map((cat) => {
              const selected = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="menu__tab"
                  onClick={() => setActiveId(cat.id)}
                >
                  {cat.label}
                  <sup>{cat.count}</sup>
                </button>
              );
            })}
          </div>

          <ul ref={listRef} className="menu__list" role="tabpanel">
            {activeCategory.items.map((item) => (
              <li key={item.name} className="menu__row">
                <div className="menu__row-main">
                  <span className="menu__name">{item.name}</span>
                  <span className="menu__note">{item.note}</span>
                </div>
                <span className="menu__dots" aria-hidden="true" />
                <span className="menu__price">
                  {item.price} <small>din</small>
                </span>
              </li>
            ))}
          </ul>

          <p className="label menu__foot">{MENU_CONTENT.footnote}</p>
        </div>

        <div className="menu__aside" aria-hidden="true">
          <svg className="menu__badge" viewBox="0 0 200 200">
            <defs>
              <path
                id="badge-circle"
                d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"
              />
            </defs>
            <text>
              <textPath href="#badge-circle">{MENU_CONTENT.badgeText}</textPath>
            </text>
            <text x="100" y="112" textAnchor="middle" className="menu__badge-star">
              ✦
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
