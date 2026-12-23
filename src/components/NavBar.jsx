import site from '../site.js';

export default function NavBar({ route }) {
  return (
    <nav className="site-nav" aria-label={site.nav.ariaLabel}>
      <a className="site-brand" href="#/">
        {site.nav.brand}
      </a>
      <div className="site-links">
        {site.nav.links.map((link) => {
          const active = route === link.route;
          return (
            <a
              key={link.route}
              className={active ? 'is-active' : ''}
              href={link.href}
              aria-current={active ? 'page' : undefined}
            >
              {link.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
