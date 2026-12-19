import { FOOTER_CONTENT } from '../../data/content';
import AnimatedLineLink from '../ui/AnimatedLineLink';
import KvartLogo from '../ui/KvartLogo';
import RichCopy from '../ui/RichCopy';

/**
 * Full-height editorial footer with ambient radial glow, giant KVART wordmark, and legal meta bar.
 */
export default function FooterSection({ onNavigateHash, onNavigateRoute }) {
  const handleLinkClick = (e, link) => {
    if (!link.external && link.href.startsWith('#') && onNavigateHash) {
      e.preventDefault();
      onNavigateHash(link.href);
    }
  };

  const handleLegalClick = (e, href) => {
    if (onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(href);
    }
  };

  return (
    <footer className="footer">
      <div className="footer__top">
        <p className="footer__line">
          <RichCopy segments={FOOTER_CONTENT.line} />
        </p>

        <div className="footer__links">
          {FOOTER_CONTENT.links.map((link) => (
            <AnimatedLineLink
              key={link.label}
              href={link.href}
              label={link.label}
              arrow={link.arrow}
              external={link.external}
              onClick={(e) => handleLinkClick(e, link)}
            />
          ))}
        </div>
      </div>

      <div className="footer__logo-wrap">
        <KvartLogo className="footer__logo" ariaLabel="KVART" />
      </div>

      <div className="footer__meta">
        <span>{FOOTER_CONTENT.copyright}</span>
        <span>{FOOTER_CONTENT.location}</span>
        <nav className="footer__legal" aria-label="Pravne informacije">
          {FOOTER_CONTENT.legalLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLegalClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <span>{FOOTER_CONTENT.colophon}</span>
      </div>
    </footer>
  );
}
