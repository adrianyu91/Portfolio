// The text version of the town: rendered on the server for visitors without JavaScript,
// and again inside the Projects screen.
import { projects, ui, type Project } from '../content';

export const external = { target: '_blank', rel: 'noopener noreferrer' };

export const hasLinks = (p: Project) => !p.closed && Boolean(p.github || p.website);

/** A closed project has no links, whatever its data says. */
export function ProjectLinks({ project }: { project: Project }) {
  if (project.closed) return null;
  return (
    <>
      {project.github && (
        <a className="btn" href={project.github} {...external}>
          {ui.projects.github}
        </a>
      )}
      {project.website && (
        <a className="btn" href={project.website} {...external}>
          {ui.projects.website}
        </a>
      )}
    </>
  );
}

export default function ProjectList() {
  return (
    <>
      {projects.map((p) => (
        <article key={p.id}>
          <h3>{p.name}</h3>
          <p>{[p.closed?.note, p.description, p.comingSoon].filter(Boolean).join(' ')}</p>
          <p>
            {ui.projects.builtWith} {p.tech.join(', ')}
          </p>
          {hasLinks(p) && (
            <div className="row">
              <ProjectLinks project={p} />
            </div>
          )}
        </article>
      ))}
    </>
  );
}
