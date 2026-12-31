'use client';

// The screens that open over the town, in one native dialog.
import { useEffect, useRef, type ReactNode } from 'react';
import { cases, links, projects, ui, type CaseId, type ProjectId } from '../content';
import ContactForm from './ContactForm';
import ProjectList, { ProjectLinks, external } from './ProjectList';

export type Screen =
  | { kind: 'project'; id: ProjectId; art: HTMLCanvasElement }
  | { kind: 'case'; id: Exclude<CaseId, 'email'>; art: HTMLCanvasElement }
  | { kind: 'projects' }
  | { kind: 'contact' };

const COLOURS: Record<ProjectId, string> = {
  tre: '#2f4bb0',
  hoop: '#5c3298',
  book: '#7c2c5c',
  card: '#2c6f72',
  car: '#2a52a4',
  order: '#a82c3c',
  inv: '#a85a1e',
};
const caseLinks: Partial<Record<CaseId, string>> = {
  resume: links.resume,
  github: links.github,
  linkedin: links.linkedin,
};

/** Shows a canvas drawn by the town. */
function Art({ canvas }: { canvas: HTMLCanvasElement }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => ref.current?.replaceChildren(canvas), [canvas]);
  return <span ref={ref} className="art" aria-hidden="true" />;
}

function Head({ title, colour, art }: { title: string; colour: string; art?: HTMLCanvasElement }) {
  return (
    <div className="top" style={{ background: colour }}>
      {art && <Art canvas={art} />}
      <h2 id="dt">{title}</h2>
    </div>
  );
}

function Body({ screen, close }: { screen: Screen; close: () => void }): ReactNode {
  const button = (text: string) => (
    <button type="button" onClick={close}>
      {text}
    </button>
  );

  if (screen.kind === 'project') {
    const p = projects.find((project) => project.id === screen.id)!;
    const tape = p.closed && <div className="tape" />;
    return (
      <>
        {tape}
        <Head title={p.name} colour={COLOURS[p.id]} art={screen.art} />
        {tape}
        <div className="in">
          {p.closed && <p className="st">{p.closed.note}</p>}
          <p>{p.description}</p>
          <p>
            {ui.projects.builtWith} {p.tech.join(', ')}
          </p>
          {p.comingSoon && <p>{p.comingSoon}</p>}
          <div className="row">
            <ProjectLinks project={p} />
            {button(ui.back)}
          </div>
        </div>
      </>
    );
  }

  if (screen.kind === 'case') {
    const c = cases.find((item) => item.id === screen.id)!;
    return (
      <>
        <Head title={c.name} colour="#86485a" art={screen.art} />
        <div className="in">
          <p>{c.text}</p>
          <div className="row">
            {c.action && (
              <a className="btn" href={caseLinks[c.id]} {...external}>
                {c.action}
              </a>
            )}
            {button(ui.close)}
          </div>
        </div>
      </>
    );
  }

  if (screen.kind === 'projects')
    return (
      <>
        <Head title={ui.projects.title} colour="#34368a" />
        <div className="in all">
          <ProjectList />
          <div className="row">{button(ui.back)}</div>
        </div>
      </>
    );

  return (
    <>
      <Head title={ui.contact.title} colour="#a82c3c" />
      <div className="in">
        <p>{ui.contact.intro}</p>
        <ContactForm />
        <div className="row">
          {[...cases]
            .reverse()
            .filter((c) => c.id !== 'about')
            .map((c) => (
              <a
                key={c.id}
                className="btn"
                href={c.id === 'email' ? `mailto:${links.email}` : caseLinks[c.id]}
                {...external}
              >
                {c.name}
              </a>
            ))}
          {button(ui.back)}
        </div>
      </div>
    </>
  );
}

export default function Screens({ screen, onClose }: { screen: Screen | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // A drag that starts inside a field and ends outside must not close the screen.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!screen || !dialog || dialog.open) return;
    opener.current = document.activeElement as HTMLElement | null;
    dialog.showModal();
    dialog.scrollTop = 0;
  }, [screen]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="dt"
      onPointerDown={(e) => (pressedOutside.current = e.target === e.currentTarget)}
      onClick={(e) => e.target === e.currentTarget && pressedOutside.current && close()}
      onClose={() => {
        onClose();
        // Back to the button that opened it. Screens reached by walking leave focus on the page.
        if (opener.current?.isConnected && opener.current !== document.body) opener.current.focus();
      }}
    >
      {screen && <Body screen={screen} close={close} />}
    </dialog>
  );
}
