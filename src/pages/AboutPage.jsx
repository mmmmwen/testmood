import { useEffect } from 'react';
import Footer from '../components/Footer.jsx';
import NavBar from '../components/NavBar.jsx';
import PageHeading from '../components/PageHeading.jsx';
import site from '../site.js';

export default function AboutPage() {
  useEffect(() => {
    document.documentElement.classList.remove('preload-anim');
  }, []);

  return (
    <>
      <NavBar route="/about" />
      <PageHeading
        className="about-hero"
        eyebrow={site.about.eyebrow}
        title={site.about.title}
        subtitle={site.about.subtitle}
      />

      <main className="card about-card" aria-label={site.about.cardAriaLabel}>
        {site.about.sections.map((section) => (
          <section key={section.heading} className="about-section">
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.list && (
              <ul className="about-list">
                {section.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="about-section">
          <h2>{site.about.source.heading}</h2>
          <p>
            {site.about.source.prefix}
            <a href={site.about.source.href} target="_blank" rel="noreferrer">
              {site.about.source.linkText}
            </a>
            {site.about.source.suffix}
          </p>
        </section>

        <a className="back-link" href="#/">
          {site.about.backLink}
        </a>
      </main>
      <Footer />
    </>
  );
}
