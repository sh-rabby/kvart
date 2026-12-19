import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { KVART_PATHS, PRELOADER_CONTENT } from '../../data/content';

/**
 * Full-screen intro preloader with liquid-wave masked KVART outline and curved curtain exit.
 */
export default function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const levelRef = useRef(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const level = levelRef.current;
    if (!root || !level) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onComplete();
      return undefined;
    }

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => onComplete(),
    });

    tl.to(counter, {
      value: 100,
      duration: 1.15,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = Math.round(counter.value);
        setPercent(p);
        // Move liquid wave mask from bottom (y=235) to top (y=-28)
        const y = 235 - (counter.value / 100) * 263;
        level.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
      },
    }).to(root, {
      yPercent: -120,
      duration: 0.85,
      ease: 'power4.inOut',
      delay: 0.12,
    });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="preloader__logo">
        <svg viewBox="0 0 812 223" aria-hidden="true">
          <defs>
            <mask
              id="pre-mask"
              maskUnits="userSpaceOnUse"
              x="0"
              y="-40"
              width="812"
              height="300"
            >
              <g ref={levelRef} transform="translate(0 235)">
                <path
                  className="preloader__wave"
                  d="M0 0 Q25 -14 50 0 T100 0 Q125 -14 150 0 T200 0 Q225 -14 250 0 T300 0 Q325 -14 350 0 T400 0 Q425 -14 450 0 T500 0 Q525 -14 550 0 T600 0 Q625 -14 650 0 T700 0 Q725 -14 750 0 T800 0 Q825 -14 850 0 T900 0 Q925 -14 950 0 T1000 0 Q1025 -14 1050 0 T1100 0 V300 H0 Z"
                  fill="#fff"
                />
              </g>
            </mask>
          </defs>
          <g className="preloader__ghost">
            {KVART_PATHS.map((item) => (
              <path key={`ghost-${item.letter}`} d={item.d} fillRule="evenodd" />
            ))}
          </g>
          <g className="preloader__fill" mask="url(#pre-mask)">
            {KVART_PATHS.map((item) => (
              <path key={`fill-${item.letter}`} d={item.d} fillRule="evenodd" />
            ))}
          </g>
        </svg>
      </div>
      <div className="preloader__meta">
        <span className="label">{PRELOADER_CONTENT.leftLabel}</span>
        <span className="label">{PRELOADER_CONTENT.rightLabel}</span>
        <div className="preloader__count">
          <span>{String(percent).padStart(2, '0')}</span>
          <span className="label">%</span>
        </div>
      </div>
    </div>
  );
}
