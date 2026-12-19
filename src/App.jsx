import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { LEGAL_PAGES } from './data/content';
import AtmosphereOverlay from './components/ui/AtmosphereOverlay';
import CupStage from './components/ui/CupStage';
import CustomCursor from './components/ui/CustomCursor';
import DaySection from './components/sections/DaySection';
import FooterSection from './components/sections/FooterSection';
import HeroSection from './components/sections/HeroSection';
import LegalPage from './components/sections/LegalPage';
import ManifestoSection from './components/sections/ManifestoSection';
import MarqueeSection from './components/sections/MarqueeSection';
import MenuSection from './components/sections/MenuSection';
import Navbar from './components/sections/Navbar';
import Preloader from './components/sections/Preloader';
import StatementSection from './components/sections/StatementSection';
import VisitSection from './components/sections/VisitSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [route, setRoute] = useState(() => window.location.pathname);
  const isLegalRoute = Boolean(LEGAL_PAGES[route]);
  const [preloaderDone, setPreloaderDone] = useState(() => isLegalRoute);
  const lenisRef = useRef(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isLegalRoute) {
      document.documentElement.style.setProperty('--nav-fg', '#eadcc7');
      return undefined;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger after fonts & layout settle
    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isLegalRoute]);

  const handleNavigateHash = useCallback((hash) => {
    const id = hash.replace('#', '');
    let targetEl = document.getElementById(id);
    if (id === 'dan') {
      const spacer = targetEl?.closest('.pin-spacer');
      if (spacer) targetEl = spacer;
    }
    if (!targetEl) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl, { duration: 1.1 });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleNavigateRoute = useCallback((nextPath) => {
    window.history.pushState({}, '', nextPath);
    setRoute(nextPath);
    window.scrollTo(0, 0);
    if (nextPath === '/') {
      setPreloaderDone(true);
    }
  }, []);

  if (isLegalRoute) {
    return (
      <>
        <AtmosphereOverlay />
        <CustomCursor />
        <LegalPage path={route} onNavigateRoute={handleNavigateRoute} />
      </>
    );
  }

  return (
    <>
      <AtmosphereOverlay />
      <CustomCursor />
      <CupStage />
      {!preloaderDone ? (
        <Preloader onComplete={() => setPreloaderDone(true)} />
      ) : null}
      <Navbar onNavigateHash={handleNavigateHash} />
      <main>
        <HeroSection ready={preloaderDone} />
        <ManifestoSection />
        <MarqueeSection />
        <DaySection />
        <MenuSection />
        <StatementSection />
        <VisitSection />
      </main>
      <FooterSection
        onNavigateHash={handleNavigateHash}
        onNavigateRoute={handleNavigateRoute}
      />
    </>
  );
}
