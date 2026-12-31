'use client';

import { ReactNode, useState } from 'react';
import { announcement, orderProjects, projectId } from '../chip';
import { pins, projects, Tech, ui } from '../content';

/** Pin configuration beside `children`, with the project list it filters below. */
export default function Datasheet({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Tech | null>(null);
  const [touched, setTouched] = useState(false);
  const matches = selected ? projects.filter((p) => p.tech.includes(selected)) : [];

  const toggle = (pin: Tech) => {
    setSelected(selected === pin ? null : pin);
    setTouched(true);
  };

  const column = (side: 'left' | 'right') => (
    <div className={`pins pins-${side}`}>
      {pins[side].map((pin) => (
        <button
          key={pin}
          type="button"
          className="pin"
          aria-pressed={selected === pin}
          onClick={() => toggle(pin)}
        >
          {pin}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="top">
        {children}
        <section aria-labelledby="pins-title">
          <h2 id="pins-title">{ui.sections.pins}</h2>
          <div className="chip" role="group" aria-label={ui.chip.group}>
            {column('left')}
            <div className="chip-body">
              {selected ? (
                <>
                  <p className="chip-note">{selected}</p>
                  <ul>
                    {matches.map((project) => (
                      <li key={project.name}>
                        <a href={`#${projectId(project.name)}`}>{project.name}</a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p className="chip-initials" aria-hidden="true">{ui.chip.initials}</p>
                  <p className="chip-note">{ui.chip.prompt}</p>
                </>
              )}
            </div>
            {column('right')}
          </div>
          <p className="sr-only" aria-live="polite">
            {touched ? announcement(matches.length, selected) : ''}
          </p>
        </section>
      </div>

      <section aria-labelledby="projects-title">
        <h2 id="projects-title" className="projects-title">{ui.sections.projects}</h2>
        {orderProjects(projects, selected).map((project) => (
          <article
            key={project.name}
            id={projectId(project.name)}
            className={selected && !project.tech.includes(selected) ? 'project dim' : 'project'}
          >
            <div>
              <h3>{project.name}</h3>
              <small>{project.when}</small>
              <small>{project.tech.join(', ')}</small>
              {project.link && (
                <a
                  className="source"
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ui.project.source}: ${project.name}`}
                >
                  {ui.project.source}
                </a>
              )}
            </div>
            <div>
              <p>{project.summary}</p>
              <dl className="errata">
                <dt>{ui.project.issue}</dt>
                <dd className="issue">{project.issue}</dd>
                <dt>{ui.project.fix}</dt>
                <dd>{project.fix}</dd>
              </dl>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
