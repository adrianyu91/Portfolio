import ContactSection from './components/ContactSection';
import Datasheet from './components/Datasheet';
import ThemeToggle from './components/ThemeToggle';
import { description, header, links, ui, verse } from './content';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function Home() {
  return (
    <div className="page">
      <header className="masthead">
        <h1>{header.name}</h1>
        <div className="part">
          <b>{header.title}</b>
          {header.location}
          <br />
          {header.revision}
          <br />
          <ThemeToggle />
        </div>
      </header>

      <main>
        <Datasheet>
          <section aria-labelledby="description-title">
            <h2 id="description-title">{ui.sections.description}</h2>
            {description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <nav className="links" aria-label="Contact links and resume">
              <a href={`mailto:${links.email}`}>{ui.links.email}</a>
              <a href={links.github} {...external}>{ui.links.github}</a>
              <a href={links.linkedin} {...external}>{ui.links.linkedin}</a>
              <a href={links.resume} {...external}>{ui.links.resume}</a>
            </nav>
          </section>
        </Datasheet>

        <ContactSection />
      </main>

      <footer className="colophon">
        <p>
          {verse.text} {verse.reference}
        </p>
        <p>
          <a href={`mailto:${links.email}`}>{links.email}</a>
        </p>
      </footer>
    </div>
  );
}
