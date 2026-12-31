import { projects } from '../content';

export default function ProjectsSection() {
  return (
    <section id="projects" className="px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-semibold mb-8">Projects and errata</h2>
        <ul className="space-y-10">
          {projects.map((project) => (
            <li key={project.name} className="space-y-2">
              <h3 className="text-2xl font-bold">{project.name}</h3>
              <p className="text-sm">
                {project.when} | {project.tech.join(', ')}
              </p>
              <p>{project.summary}</p>
              <dl>
                <dt className="font-semibold">Known issue</dt>
                <dd>{project.issue}</dd>
                <dt className="font-semibold mt-2">Fix</dt>
                <dd>{project.fix}</dd>
              </dl>
              {project.link && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block underline"
                  aria-label={`${project.name} on GitHub`}
                >
                  View on GitHub
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
