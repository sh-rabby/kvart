import { useEffect, useState } from 'react';
import { NAV_CONTENT, SITE_META } from '../../data/content';
import KvartLogo from '../ui/KvartLogo';
import RollLink from '../ui/RollLink';

function formatBelgradeTime() {
  try {
    return new Intl.DateTimeFormat('sr-RS', {
      timeZone: 'Europe/Belgrade',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
}

/**
 * Fixed top navigation bar with live Obrenovac clock and rolling text links.
 */
export default function Navbar({ onNavigateHash }) {
  const [time, setTime] = useState(formatBelgradeTime);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTime(formatBelgradeTime());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleClick = (e, href) => {
    if (onNavigateHash) {
      e.preventDefault();
      onNavigateHash(href);
    }
  };

  return (
    <header className="nav">
      <a
        href="#top"
        className="nav__logo"
        aria-label={NAV_CONTENT.logoAriaLabel}
        onClick={(e) => handleClick(e, '#top')}
      >
        <KvartLogo />
      </a>
      <div className="nav__clock label">
        <span className="nav__pulse" aria-hidden="true" />
        {SITE_META.city} <span className="nav__time">{time}</span>
      </div>
      <nav className="nav__links" aria-label="Glavna navigacija">
        {NAV_CONTENT.links.map((item) => (
          <RollLink
            key={item.href}
            href={item.href}
            label={item.label}
            className="nav__link"
            onClick={(e) => handleClick(e, item.href)}
          />
        ))}
        <RollLink
          href={NAV_CONTENT.cta.href}
          label={NAV_CONTENT.cta.label}
          className="nav__cta"
          onClick={(e) => handleClick(e, NAV_CONTENT.cta.href)}
        />
      </nav>
    </header>
  );
}
