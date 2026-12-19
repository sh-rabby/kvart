import { FOOTER_CONTENT, LEGAL_PAGES } from '../../data/content';
import AnimatedLineLink from '../ui/AnimatedLineLink';
import KvartLogo from '../ui/KvartLogo';

/**
 * Editorial legal & support subpage matching the KVART typography and sticky table of contents.
 */
export default function LegalPage({ path, onNavigateRoute }) {
  const page = LEGAL_PAGES[path] || LEGAL_PAGES['/politika-privatnosti'];

  const handleRoute = (e, target) => {
    e.preventDefault();
    onNavigateRoute(target);
  };

  return (
    <div className="min-h-screen">
      <header className="legal-nav">
        <a
          href="/"
          className="legal-nav__logo"
          aria-label="KVART — početna"
          onClick={(e) => handleRoute(e, '/')}
        >
          <KvartLogo />
        </a>
        <AnimatedLineLink
          href="/"
          label="Nazad na sajt"
          arrow="←"
          onClick={(e) => handleRoute(e, '/')}
        />
      </header>

      <main className="legal">
        <div className="legal__head">
          <span className="label">{page.eyebrow}</span>
          <h1 className="legal__title">{page.title}</h1>
        </div>

        <div className="legal__grid">
          <aside className="legal__toc">
            <span className="label">Sadržaj</span>
            <ol>
              {page.sections.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`}>{sec.heading}</a>
                </li>
              ))}
            </ol>
          </aside>

          <div className="legal__body">
            <p className="legal__intro">{page.intro}</p>
            {page.sections.map((sec) => (
              <section key={sec.id} id={sec.id}>
                <h2>
                  <span className="legal__num">{sec.num}</span>
                  <span>{sec.heading}</span>
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {sec.bullets ? (
                  <ul>
                    {sec.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </main>

      <footer className="legal-foot label">
        <span>{FOOTER_CONTENT.copyright}</span>
        <div className="legal-foot__links">
          {FOOTER_CONTENT.legalLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleRoute(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
