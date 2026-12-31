import { cases, header, links, ui } from './content';
import ProjectList, { external } from './town/ProjectList';
import Town from './town/Town';

// Without JavaScript the town cannot run, so the text version takes its place.
const noScript = '#town{display:none}#list{display:block}html,body{height:auto;overflow:auto}';

export default function Home() {
  const about = cases.find((c) => c.id === 'about')!;
  return (
    <>
      <noscript>
        <style>{noScript}</style>
      </noscript>
      <Town />
      <main id="list" className="card">
        <h1>{header.name}</h1>
        <p>
          {header.title}, {header.city}
        </p>
        <section aria-labelledby="about-title">
          <h2 id="about-title">{about.name}</h2>
          <p>{about.text}</p>
        </section>
        <section aria-labelledby="projects-title">
          <h2 id="projects-title">{ui.projects.title}</h2>
          <ProjectList />
        </section>
        <nav className="row" aria-label={ui.contact.title}>
          <a className="btn" href={`mailto:${links.email}`}>
            {links.email}
          </a>
          {cases
            .filter((c) => c.id === 'resume' || c.id === 'github' || c.id === 'linkedin')
            .map((c) => (
              <a
                key={c.id}
                className="btn"
                href={links[c.id as 'resume' | 'github' | 'linkedin']}
                {...external}
              >
                {c.name}
              </a>
            ))}
        </nav>
      </main>
    </>
  );
}
